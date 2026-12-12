import { beforeAll, describe, expect, it } from "vitest";
import { createGeminiProvider } from "@/domain/llm/gemini";
import { extractiveProvider } from "@/domain/llm/extractive";
import { generateBrief } from "@/domain/brief/generate";
import { clearGitHubCache, createGitHubClient } from "@/domain/github/client";
import { collectSources } from "@/domain/github/collectSources";
import { parsePrUrl } from "@/domain/github/parseUrl";
import type { BriefInput } from "@/domain/llm";
import type { StreamEvent } from "@/domain/types";


const overloaded = () => new Response(JSON.stringify({ error: { status: "UNAVAILABLE", message: "This model is currently experiencing high demand." } }), { status: 503 });
const answer = async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(await extractiveProvider.generate(input)) }] } }] }));
const noSleep = async () => {};

const routes: Record<string, unknown> = {
  "/repos/o/r/pulls/5": { title: "Adopt Node 18", body: "Here is a proposal to set Node 18 as the minimum version. See CI changes.", html_url: "https://github.com/o/r/pull/5", state: "open", merged_at: null, user: { login: "a" }, base: { ref: "main", repo: { default_branch: "main" } }, head: { ref: "x" }, changed_files: 0 },
};
const github = createGitHubClient({
  fetchImpl: (async (u: RequestInfo | URL) => {
    if (String(u).startsWith("https://raw.githubusercontent.com")) return new Response("404: Not Found", { status: 404 });
    const path = String(u).replace("https://api.github.com", "").split("?")[0];
    return path in routes ? new Response(JSON.stringify(routes[path])) : new Response("[]", { status: path.endsWith("/readme") ? 404 : 200 });
  }) as typeof fetch,
});

let input: BriefInput;
beforeAll(async () => {
  clearGitHubCache();
  input = await collectSources(github, parsePrUrl("https://github.com/o/r/pull/5"));
});

describe("gemini provider", () => {
  it("retries a 503 and succeeds on the same model", async () => {
    let calls = 0;
    const p = createGeminiProvider({ apiKey: "k", models: ["a"], sleep: noSleep, fetchImpl: (async () => (++calls < 3 ? overloaded() : answer())) as typeof fetch });
    const notes: string[] = [];
    await p.generate(input, { onStatus: (d) => notes.push(d) });
    expect(calls).toBe(3);
    expect(notes).toEqual(["Model busy, retrying (2 of 3)", "Model busy, retrying (3 of 3)"]);
    expect(p.id).toBe("gemini:a");
  });

  it("switches to the fallback model when the main one stays overloaded", async () => {
    const seen: string[] = [];
    const p = createGeminiProvider({
      apiKey: "k", models: ["a", "b"], sleep: noSleep,
      fetchImpl: (async (url: RequestInfo | URL) => {
        const model = String(url).includes("/a:") ? "a" : "b";
        seen.push(model);
        return model === "a" ? overloaded() : answer();
      }) as typeof fetch,
    });
    await p.generate(input);
    expect(seen).toEqual(["a", "a", "a", "b"]);
    expect(p.id).toBe("gemini:b");
  });

  it("does not retry a rejected key", async () => {
    let calls = 0;
    const p = createGeminiProvider({ apiKey: "k", models: ["a", "b"], sleep: noSleep, fetchImpl: (async () => (calls++, new Response("{}", { status: 403 }))) as typeof fetch });
    await expect(p.generate(input)).rejects.toMatchObject({ code: "not_configured" });
    expect(calls).toBe(1);
  });
});

describe("generateBrief with every model down", () => {
  it("returns a quote-only draft with a warning instead of an error", async () => {
    const events: StreamEvent[] = [];
    const provider = createGeminiProvider({ apiKey: "k", models: ["a", "b"], sleep: noSleep, fetchImpl: (async () => overloaded()) as typeof fetch });
    await generateBrief("https://github.com/o/r/pull/5", (e) => events.push(e), { github, provider, fallback: extractiveProvider });
    const last = events.at(-1)!;
    expect(last.type).toBe("result");
    if (last.type !== "result") return;
    expect(last.result.generator).toBe(extractiveProvider.id);
    expect(last.result.coverage.warnings[0]).toMatch(/overloaded/);
  });

  it("still shows the error when the fallback is turned off", async () => {
    const events: StreamEvent[] = [];
    const provider = createGeminiProvider({ apiKey: "k", models: ["a"], sleep: noSleep, fetchImpl: (async () => overloaded()) as typeof fetch });
    await generateBrief("https://github.com/o/r/pull/5", (e) => events.push(e), { github, provider, fallback: null });
    expect(events.at(-1)).toMatchObject({ type: "error", error: { code: "generation_failed", retryable: true } });
  });
});
