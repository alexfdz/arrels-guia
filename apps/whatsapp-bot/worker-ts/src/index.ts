/** Worker entry: the browser chat, the privacy page and the WhatsApp Cloud API webhook. */

import { answer, barcelonaToday } from "./agent";
import type { Turn } from "./agent";
import { CatalogSource } from "./backend";
import { Catalog } from "./catalog";
import type { Guide } from "./catalog";
import privacyPage from "./generated/privacidad.html";
import guideData from "./generated/guia.json";
import webchatPage from "./generated/webchat.html";
import { GROQ_BASE_URL, OpenAICompatible } from "./providers";
import type { Fetch } from "./providers";
import { record } from "./stats";
import { CloudApi, parse, signatureOk } from "./whatsapp";
import type { Incoming } from "./whatsapp";

interface Env {
  DB: D1Database;
  LLM_API_KEY?: string;
  LLM_MODEL?: string;
  LLM_BASE_URL?: string;
  STT_MODEL?: string;
  WEB_CHAT?: string;
  GUIA_API_URL?: string;
  WHATSAPP_VERIFY_TOKEN?: string;
  WHATSAPP_APP_SECRET?: string;
  WHATSAPP_TOKEN?: string;
  WHATSAPP_PHONE_NUMBER_ID?: string;
  GRAPH_API_VERSION?: string;
}

type Handler = (request: Request, env: Env, ctx: ExecutionContext) => Promise<Response>;

const LOCATION_REPLY =
  "📍 No uso ni guardo tu ubicación. Escríbeme el barrio o la estación de metro y lo que " +
  "necesitas (comer, ducha, descansar…).";
const UNSUPPORTED_REPLY =
  "✍️ 🎙️ Escríbeme o envíame un audio con lo que necesitas (comer, ducha, descansar…).";
const ERROR_REPLY =
  "⚠️ Ahora no puedo responder. Prueba en unos minutos o ve a Arrels: c/ Riereta, 24.";
const EMPTY_WEB_REPLY = "✍️ 🎙️ Escríbeme o envíame un audio con lo que necesitas.";
const RECENT_LIMIT = 500;

const http: Fetch = (input, init) => fetch(input, init);
const recentIds: string[] = [];
let catalogSource: CatalogSource | undefined;

function requiredVar(env: Env, name: Exclude<keyof Env, "DB">): string {
  const value = env[name];
  if (!value) {
    throw new Error(`Missing Worker variable ${name}; set it in vars or with wrangler secret put`);
  }
  return value;
}

function source(env: Env): CatalogSource {
  catalogSource ??= new CatalogSource(new Catalog(guideData as Guide), env.GUIA_API_URL, http);
  return catalogSource;
}

function model(env: Env): OpenAICompatible {
  const settings = {
    baseUrl: env.LLM_BASE_URL ?? GROQ_BASE_URL,
    apiKey: requiredVar(env, "LLM_API_KEY"),
    model: requiredVar(env, "LLM_MODEL"),
    sttModel: env.STT_MODEL ?? "whisper-large-v3-turbo",
  };
  return new OpenAICompatible(settings, http);
}

function cloudApi(env: Env): CloudApi {
  const token = requiredVar(env, "WHATSAPP_TOKEN");
  const phone = requiredVar(env, "WHATSAPP_PHONE_NUMBER_ID");
  return new CloudApi(token, phone, env.GRAPH_API_VERSION ?? "v23.0", http);
}

function html(page: string): Response {
  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

function sameText(given: string, expected: string): boolean {
  const a = new TextEncoder().encode(given);
  const b = new TextEncoder().encode(expected);
  return a.byteLength === b.byteLength && crypto.subtle.timingSafeEqual(a, b);
}

async function formFields(request: Request): Promise<{ question: string; audio: File | null }> {
  try {
    const form = await request.formData();
    const question = form.get("question");
    const audio = form.get("audio");
    return {
      question: typeof question === "string" ? question : "",
      audio: audio instanceof File ? audio : null,
    };
  } catch {
    return { question: "", audio: null };
  }
}

const ask: Handler = async (request, env, ctx) => {
  const client = model(env);
  let { question, audio } = await formFields(request);
  let heard = "";
  if (audio !== null) {
    heard = await client.transcribe(audio, audio.name || "voice.webm");
    question = heard;
  }
  if (!question.trim()) {
    return Response.json({ heard: "", reply: EMPTY_WEB_REPLY });
  }
  const turn = await answer(question, await source(env).get(), client);
  const channel = audio === null ? "web-texto" : "web-voz";
  ctx.waitUntil(record(env.DB, turn, channel, barcelonaToday()));
  return Response.json({ heard, reply: turn.reply });
};

const verify: Handler = async (request, env) => {
  const params = new URL(request.url).searchParams;
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");
  if (mode === null || token === null || challenge === null) {
    return Response.json(
      { detail: "hub.mode, hub.verify_token and hub.challenge are required" },
      {
        status: 422,
      },
    );
  }
  if (mode === "subscribe" && sameText(token, requiredVar(env, "WHATSAPP_VERIFY_TOKEN"))) {
    return new Response(challenge, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  return Response.json({ detail: "Verify token does not match" }, { status: 403 });
};

async function questionOf(message: Incoming, client: OpenAICompatible, api: CloudApi) {
  if (message.kind === "text") {
    return message.text.trim();
  }
  if (message.kind === "audio") {
    return client.transcribe(await api.download(message.mediaId));
  }
  return "";
}

async function handle(message: Incoming, env: Env): Promise<void> {
  const client = model(env);
  const api = cloudApi(env);
  try {
    await api.markRead(message.messageId);
  } catch (error) {
    console.warn(`Could not mark message as read: ${String(error)}`);
  }
  if (message.kind === "location") {
    await api.sendText(message.sender, LOCATION_REPLY);
    return;
  }
  let question: string;
  let turn: Turn;
  try {
    question = await questionOf(message, client, api);
    if (!question) {
      await api.sendText(message.sender, UNSUPPORTED_REPLY);
      return;
    }
    turn = await answer(question, await source(env).get(), client);
  } catch (error) {
    console.error(`Failed to answer a ${message.kind} message: ${String(error)}`);
    await api.sendText(message.sender, ERROR_REPLY);
    return;
  }
  const prefix = message.kind === "audio" ? `🎙️ «${question}»\n\n` : "";
  await api.sendText(message.sender, prefix + turn.reply);
  console.info(`Replied to a ${message.kind} message: ${turn.language}, ${turn.kind}`);
  await record(env.DB, turn, message.kind === "audio" ? "voz" : "texto", barcelonaToday());
}

function remember(messageId: string): void {
  recentIds.push(messageId);
  if (recentIds.length > RECENT_LIMIT) {
    recentIds.shift();
  }
}

const receive: Handler = async (request, env, ctx) => {
  const body = await request.arrayBuffer();
  const header = request.headers.get("X-Hub-Signature-256");
  if (!(await signatureOk(body, header, requiredVar(env, "WHATSAPP_APP_SECRET")))) {
    console.warn("Rejected a webhook call with a bad or missing signature; check the app secret");
    return Response.json({ detail: "Bad signature" }, { status: 401 });
  }
  const messages = parse(JSON.parse(new TextDecoder().decode(body)));
  console.info(`Webhook call with ${messages.length} user message(s)`);
  for (const message of messages) {
    if (recentIds.includes(message.messageId)) {
      console.info(`Skipping a ${message.kind} message Meta already delivered`);
      continue;
    }
    console.info(`Answering a ${message.kind} message`);
    remember(message.messageId);
    const work = handle(message, env).catch((error: unknown) => {
      console.error(`Failed to handle a ${message.kind} message: ${String(error)}`);
    });
    ctx.waitUntil(work);
  }
  return Response.json({ ok: true });
};

function routes(env: Env): Record<string, Handler> {
  const table: Record<string, Handler> = {
    "GET /privacidad": async () => html(privacyPage),
    "GET /webhook": verify,
    "POST /webhook": receive,
  };
  if (env.WEB_CHAT === "1") {
    table["GET /chat"] = async () => html(webchatPage);
    table["POST /chat/ask"] = ask;
  }
  return table;
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    const table = routes(env);
    const handler = table[`${request.method} ${pathname}`];
    if (handler === undefined) {
      const known = Object.keys(table).some((key) => key.endsWith(` ${pathname}`));
      return known
        ? Response.json({ detail: "Method Not Allowed" }, { status: 405 })
        : Response.json({ detail: "Not Found" }, { status: 404 });
    }
    try {
      return await handler(request, env, ctx);
    } catch (error) {
      console.error(`${request.method} ${pathname} failed: ${String(error)}`);
      return new Response("Internal Server Error", { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;
