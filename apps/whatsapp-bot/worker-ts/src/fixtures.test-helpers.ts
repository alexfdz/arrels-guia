/** Test fixtures shared by the vitest suites (mirrors tests/conftest.py). */

import { Catalog } from "./catalog";
import type { Service } from "./catalog";
import type { ChatClient, ChatMessage } from "./providers";

export function service(id: string, overrides: Partial<Service> = {}): Service {
  return {
    id,
    resource_id: id.split("-")[0] ?? id,
    name: `Centro ${id}`,
    category: "higiene",
    group: null,
    address: "c/ Riereta, 24",
    transit: "L2 Paral·lel",
    women: false,
    pets: false,
    text: "Servicio de ducha de lunes a viernes de 9h a 12h.",
    tags: ["ducha"],
    lat: 41.37,
    lon: 2.16,
    district: "Ciutat Vella",
    ...overrides,
  };
}

export function makeCatalog(): Catalog {
  return new Catalog({
    source: "test",
    extracted: "2026-11-28",
    services: [
      service("1-higiene-0"),
      service("2-higiene-1", { district: "Gràcia", women: true, pets: true, lat: null }),
      service("3-comer-2", { category: "comer", tags: ["desayuno"], text: "Desayuno 8h." }),
    ],
    notices: [{ id: "aviso-0", category: "comer", text: "Máximo 3 días al año." }],
  });
}

/** Replays scripted assistant messages and records what the agent sent. */
export class FakeClient implements ChatClient {
  readonly calls: ChatMessage[][] = [];
  private readonly replies: ChatMessage[];

  constructor(...replies: ChatMessage[]) {
    this.replies = replies;
  }

  async complete(messages: ChatMessage[]): Promise<ChatMessage> {
    this.calls.push([...messages]);
    const reply = this.replies.shift();
    if (reply === undefined) {
      throw new Error("FakeClient ran out of scripted replies");
    }
    return reply;
  }
}

export function toolCall(args: Record<string, unknown>, id = "call-1"): ChatMessage {
  const fn = { name: "buscar_servicios", arguments: JSON.stringify(args) };
  return { role: "assistant", tool_calls: [{ id, type: "function", function: fn }] };
}

export function final(answer: Record<string, unknown>): ChatMessage {
  return { role: "assistant", content: JSON.stringify(answer) };
}
