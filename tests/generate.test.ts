import { beforeEach, describe, expect, it } from "vitest";
import { generateBrief } from "@/domain/brief/generate";
import { clearGitHubCache, createGitHubClient } from "@/domain/github/client";
import { extractiveProvider } from "@/domain/llm/extractive";
import type { StreamEvent } from "@/domain/types";

// Shapes mirror real GitHub REST responses (checked against expressjs/express#5595).
const routes: Record<string, unknown> = {
  "/repos/o/r/pulls/5": { title: "Adopt Node 18", body: "Here is a proposal to set Node 18 as the minimum version. See CI changes.", html_url: "https://github.com/o/r/pull/5", state: "open", merged_at: null, user: { login: "a" }, base: { ref: "main", repo: { default_branch: "main" } }, head: { ref: "x" }, changed_files: 2 },
  "/repos/o/r/pulls/5/files": [
    { filename: ".github/workflows/ci.yml", status: "modified", additions: 3, deletions: 9, patch: "@@ -1 +1 @@\n-node: [14, 16]\n+node: [18, 20]" },
    { filename: "test/app.test.js", status: "modified", additions: 1, deletions: 0, patch: "+it('works on 18', () => {})" },
  ],
  "/repos/o/r/issues/5/comments": [{ id: 1, body: "Should we keep legacy CI?", html_url: "https://github.com/o/r/pull/5#issuecomment-1", user: { login: "b" } }],
  "/repos/o/r/pulls/5/reviews": [{ id: 2, body: "", html_url: "https://github.com/o/r/pull/5#pullrequestreview-2", state: "CHANGES_REQUESTED", user: { login: "c" } }],
  "/repos/o/r/pulls/5/comments": [{ id: 3, body: "Rename this to legacy please", html_url: "https://github.com/o/r/pull/5#discussion_r3", path: ".github/workflows/ci.yml", line: null, user: { login: "c" } }],
  "raw:/o/r/main/README.md": "# r\nRun npm test.",
};
const fetchImpl = (async (input: RequestInfo | URL) => {
  const url = String(input);
  if (url.startsWith("https://raw.githubusercontent.com")) {
    const key = "raw:" + url.replace("https://raw.githubusercontent.com", "");
    return key in routes ? new Response(routes[key] as string) : new Response("404: Not Found", { status: 404 });
  }
  const path = String(input).replace("https://api.github.com", "").split("?")[0];
  return path in routes ? new Response(JSON.stringify(routes[path])) : new Response("{}", { status: 404 });
}) as typeof fetch;

describe("generateBrief", () => {
  beforeEach(() => clearGitHubCache());

  it("streams real stages and a verified result", async () => {
    const events: StreamEvent[] = [];
    await generateBrief("https://github.com/o/r/pull/5", (e) => events.push(e), { github: createGitHubClient({ fetchImpl }), provider: extractiveProvider });
    const last = events.at(-1)!;
    expect(last.type).toBe("result");
    if (last.type !== "result") return;
    const { result } = last;
    expect(result.sources.map((s) => s.type)).toEqual(["pr_description", "diff", "diff", "conversation_comment", "review_summary", "inline_review_comment", "readme"]);
    expect(result.sources.find((s) => s.type === "review_summary")?.excerpt).toMatch(/changes requested/);
    expect(result.brief.start.nextAction.kind).toBe("inspect_test");
    expect(result.coverage.items.find((i) => i.label === "CONTRIBUTING")?.status).toBe("not_found");
    expect(events.filter((e) => e.type === "stage").map((e) => e.type === "stage" && e.stage)).toContain("verify");
  });

  it("fails fast without a model key and keeps a clear message", async () => {
    const events: StreamEvent[] = [];
    const prev = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    await generateBrief("https://github.com/o/r/pull/5", (e) => events.push(e), { github: createGitHubClient({ fetchImpl }) });
    process.env.GEMINI_API_KEY = prev;
    expect(events).toEqual([expect.objectContaining({ type: "error", error: expect.objectContaining({ code: "not_configured" }) })]);
  });
});
