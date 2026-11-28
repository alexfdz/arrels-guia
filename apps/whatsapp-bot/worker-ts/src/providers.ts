/** OpenAI-compatible model and speech-to-text clients over plain fetch (Groq by default). */

export const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
export const TOOL_REMINDER =
  "Solo existe la herramienta buscar_servicios. La respuesta final se escribe como texto JSON " +
  "en el contenido del mensaje, nunca como llamada a una herramienta.";
const TIMEOUT_MS = 40_000;
const MAX_RETRIES = 2;

export interface ToolCall {
  id: string;
  type: string;
  function: { name: string; arguments: string };
}

export interface ChatMessage {
  role: string;
  content?: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

/** The subset of an OpenAI-compatible client the agent needs. */
export interface ChatClient {
  complete(messages: ChatMessage[], tools: unknown[]): Promise<ChatMessage>;
}

export type Fetch = (input: string, init: RequestInit) => Promise<Response>;

/** Provider settings; any OpenAI-compatible endpoint works (Groq, Mistral, OpenAI…). */
export interface Settings {
  baseUrl: string;
  apiKey: string;
  model: string;
  sttModel: string;
}

/** A non-2xx answer from the provider, with the body that explains it. */
export class ProviderError extends Error {
  readonly status: number;

  constructor(status: number, body: string) {
    super(`Error code: ${status} - ${body}`);
    this.name = "ProviderError";
    this.status = status;
  }
}

/** Groq rejects a reply in which the model invents a tool (e.g. 'json'). */
export function isUnknownToolCall(error: unknown): boolean {
  return (
    error instanceof ProviderError &&
    error.status === 400 &&
    error.message.includes("tool call validation failed")
  );
}

function shouldRetry(status: number): boolean {
  return status === 408 || status === 409 || status === 429 || status >= 500;
}

/** The OpenAI SDK's backoff: honour Retry-After up to a minute, else 0.5 s doubling to 8 s. */
function retryDelayMs(response: Response | undefined, attempt: number): number {
  const header = Number(response?.headers.get("retry-after") ?? Number.NaN);
  if (header > 0 && header <= 60) {
    return header * 1000;
  }
  return Math.min(500 * 2 ** attempt, 8000) * (1 - 0.25 * Math.random());
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

function pickMessage(message: Record<string, unknown>): ChatMessage {
  const picked: ChatMessage = { role: String(message["role"] ?? "assistant") };
  if (typeof message["content"] === "string") {
    picked.content = message["content"];
  }
  if (Array.isArray(message["tool_calls"])) {
    picked.tool_calls = message["tool_calls"] as ToolCall[];
  }
  return picked;
}

/** Chat completions with tools, plus audio transcription on the same endpoint. */
export class OpenAICompatible implements ChatClient {
  private readonly settings: Settings;
  private readonly http: Fetch;

  constructor(settings: Settings, http: Fetch = (input, init) => fetch(input, init)) {
    this.settings = settings;
    this.http = http;
  }

  /** Ask for the next message; if the model invents a tool, remind it, then forbid tools. */
  async complete(messages: ChatMessage[], tools: unknown[]): Promise<ChatMessage> {
    try {
      return await this.create(messages, tools, "auto");
    } catch (error) {
      if (!isUnknownToolCall(error)) {
        throw error;
      }
      console.warn("Model called a tool that does not exist; retrying with a reminder");
    }
    const reminded = [...messages, { role: "system", content: TOOL_REMINDER }];
    try {
      return await this.create(reminded, tools, "auto");
    } catch (error) {
      if (!isUnknownToolCall(error)) {
        throw error;
      }
      console.warn("Model invented a tool again; retrying with tools disabled");
    }
    return this.create(reminded, tools, "none");
  }

  async create(messages: ChatMessage[], tools: unknown[], choice: string): Promise<ChatMessage> {
    const body = JSON.stringify({
      model: this.settings.model,
      messages,
      tools,
      tool_choice: choice,
      temperature: 0,
    });
    const response = await this.post("/chat/completions", body, "application/json");
    const data = (await response.json()) as { choices?: { message?: Record<string, unknown> }[] };
    const message = data.choices?.[0]?.message;
    if (message === undefined) {
      throw new Error("The model's response had no message in choices[0]");
    }
    return pickMessage(message);
  }

  async transcribe(audio: Blob, filename = "voice.ogg"): Promise<string> {
    const form = new FormData();
    form.append("model", this.settings.sttModel);
    form.append("file", audio, filename);
    const response = await this.post("/audio/transcriptions", form, undefined);
    const data = (await response.json()) as { text?: string };
    return (data.text ?? "").trim();
  }

  /** POST with the SDK's retry policy: connection errors, timeouts, 408, 409, 429 and 5xx. */
  private async post(path: string, body: BodyInit, type: string | undefined): Promise<Response> {
    const headers: Record<string, string> = { Authorization: `Bearer ${this.settings.apiKey}` };
    if (type !== undefined) {
      headers["Content-Type"] = type;
    }
    const url = `${this.settings.baseUrl.replace(/\/+$/, "")}${path}`;
    for (let attempt = 0; ; attempt += 1) {
      let response: Response | undefined;
      try {
        const signal = AbortSignal.timeout(TIMEOUT_MS);
        response = await this.http(url, { method: "POST", headers, body, signal });
      } catch (error) {
        if (attempt >= MAX_RETRIES) {
          throw error;
        }
      }
      if (response?.ok) {
        return response;
      }
      if (response !== undefined && (attempt >= MAX_RETRIES || !shouldRetry(response.status))) {
        throw new ProviderError(response.status, await response.text());
      }
      await sleep(retryDelayMs(response, attempt));
    }
  }
}
