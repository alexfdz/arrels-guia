/** WhatsApp Cloud API: parse webhooks, check signatures, download voice notes, send replies. */

import type { Fetch } from "./providers";

/** One user message. `sender` is used only to reply and is never stored. */
export interface Incoming {
  messageId: string;
  sender: string;
  kind: string;
  text: string;
  mediaId: string;
}

type Json = Record<string, unknown>;

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[\da-f]*$/i.test(hex)) {
    return null;
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/** Check X-Hub-Signature-256 in constant time (crypto.subtle.verify). */
export async function signatureOk(
  body: ArrayBuffer,
  header: string | null,
  appSecret: string,
): Promise<boolean> {
  if (!header || !header.startsWith("sha256=")) {
    return false;
  }
  const signature = hexToBytes(header.slice("sha256=".length));
  if (signature === null) {
    return false;
  }
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(appSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  return crypto.subtle.verify("HMAC", key, signature, body);
}

function list(value: unknown): Json[] {
  return Array.isArray(value) ? (value as Json[]) : [];
}

function object(value: unknown): Json {
  return typeof value === "object" && value !== null ? (value as Json) : {};
}

/** Extract user messages; delivery statuses and other events are ignored. */
export function parse(payload: unknown): Incoming[] {
  const found: Incoming[] = [];
  for (const entry of list(object(payload)["entry"])) {
    for (const change of list(entry["changes"])) {
      for (const message of list(object(change["value"])["messages"])) {
        const kind = typeof message["type"] === "string" ? message["type"] : "unknown";
        const body = object(message["text"])["body"];
        const mediaId = kind === "audio" ? object(message["audio"])["id"] : "";
        found.push({
          messageId: String(message["id"]),
          sender: String(message["from"]),
          kind,
          text: typeof body === "string" ? body : "",
          mediaId: typeof mediaId === "string" ? mediaId : "",
        });
      }
    }
  }
  return found;
}

/** Minimal Graph API client for one business phone number. */
export class CloudApi {
  private readonly base: string;
  private readonly phoneNumberId: string;
  private readonly token: string;
  private readonly http: Fetch;

  constructor(token: string, phoneNumberId: string, version: string, http: Fetch) {
    this.base = `https://graph.facebook.com/${version}`;
    this.phoneNumberId = phoneNumberId;
    this.token = token;
    this.http = http;
  }

  private async request(url: string, init: RequestInit = {}): Promise<Response> {
    const headers = { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" };
    return this.http(url, { ...init, headers, signal: AbortSignal.timeout(30_000) });
  }

  private async post(body: Json): Promise<void> {
    const url = `${this.base}/${this.phoneNumberId}/messages`;
    const payload = JSON.stringify({ messaging_product: "whatsapp", ...body });
    const response = await this.request(url, { method: "POST", body: payload });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 300);
      throw new Error(`WhatsApp API ${response.status}: ${detail}`);
    }
  }

  async sendText(to: string, text: string): Promise<void> {
    const body = [...text].slice(0, 4096).join("");
    await this.post({ to, type: "text", text: { body, preview_url: false } });
  }

  /** Blue ticks plus the typing indicator while the model thinks (free). */
  async markRead(messageId: string): Promise<void> {
    await this.post({ status: "read", message_id: messageId, typing_indicator: { type: "text" } });
  }

  async download(mediaId: string): Promise<Blob> {
    const meta = await this.request(`${this.base}/${mediaId}`);
    if (!meta.ok) {
      throw new Error(`WhatsApp media lookup failed with HTTP ${meta.status}`);
    }
    const { url } = (await meta.json()) as { url: string };
    const media = await this.request(url);
    if (!media.ok) {
      throw new Error(`WhatsApp media download failed with HTTP ${media.status}`);
    }
    return media.blob();
  }
}
