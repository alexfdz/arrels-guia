import { describe, expect, it } from "vitest";

import { OpenAICompatible, ProviderError, TOOL_REMINDER } from "./providers";
import type { Fetch } from "./providers";

const SETTINGS = { baseUrl: "http://test", apiKey: "k", model: "m", sttModel: "s" };
const UNKNOWN_TOOL = "tool call validation failed: attempted to call tool 'json'";

function scripted(...outcomes: Response[]): { http: Fetch; bodies: Record<string, unknown>[] } {
  const bodies: Record<string, unknown>[] = [];
  const http: Fetch = async (_url, init) => {
    bodies.push(JSON.parse(String(init.body)) as Record<string, unknown>);
    const outcome = outcomes.shift();
    if (outcome === undefined) {
      throw new Error("No scripted response left");
    }
    return outcome;
  };
  return { http, bodies };
}

const reply = (content: string): Response =>
  Response.json({ choices: [{ message: { role: "assistant", content, reasoning: "…" } }] });
const badRequest = (message: string): Response =>
  Response.json({ error: { message } }, { status: 400 });

describe("OpenAICompatible.complete", () => {
  it("retries an invented tool with a reminder", async () => {
    const { http, bodies } = scripted(badRequest(UNKNOWN_TOOL), reply("{}"));
    const message = await new OpenAICompatible(SETTINGS, http).complete([], []);
    expect(message).toEqual({ role: "assistant", content: "{}" });
    const messages = bodies[1]?.["messages"] as { content: string }[];
    expect(messages.at(-1)?.content).toBe(TOOL_REMINDER);
    expect(bodies[1]?.["tool_choice"]).toBe("auto");
  });

  it("disables tools after a second invented tool", async () => {
    const { http, bodies } = scripted(
      badRequest(UNKNOWN_TOOL),
      badRequest(UNKNOWN_TOOL),
      reply("{}"),
    );
    await new OpenAICompatible(SETTINGS, http).complete([], []);
    expect(bodies[2]?.["tool_choice"]).toBe("none");
  });

  it("raises other bad requests", async () => {
    const { http } = scripted(badRequest("context length exceeded"));
    await expect(new OpenAICompatible(SETTINGS, http).complete([], [])).rejects.toThrow(
      ProviderError,
    );
  });
});
