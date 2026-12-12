import { describe, expect, it } from "vitest";
import { collectSources } from "@/domain/github/collectSources";
import { createGitHubClient } from "@/domain/github/client";

function fakeFetch(routes: Record<string, unknown>): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const path = String(input).replace("https://api.github.com", "").split("?")[0];
    if (path in routes) return new Response(JSON.stringify(routes[path]), { status: 200 });
    return new Response("{}", { status: 404 });
  }) as typeof fetch;
}

describe("collectSources", () => {
  it("handles a sparse PR and reports gaps", async () => {
    const gh = createGitHubClient({
      fetchImpl: fakeFetch({
        "/repos/o/r/pulls/1": { title: "t", body: "", html_url: "https://github.com/o/r/pull/1", state: "open", merged_at: null, user: { login: "u" }, base: { ref: "main", repo: { default_branch: "main" } }, head: { ref: "x" }, changed_files: 1 },
        "/repos/o/r/pulls/1/files": [{ filename: "a.ts", status: "modified", additions: 1, deletions: 0, patch: "+x" }],
        "/repos/o/r/issues/1/comments": [{ id: 1, body: "deployed!", html_url: "h", user: { login: "vercel[bot]" } }],
        "/repos/o/r/pulls/1/reviews": [],
        "/repos/o/r/pulls/1/comments": [],
      }),
    });
    const { sources, coverage } = await collectSources(gh, { owner: "o", repo: "r", number: 1 });
    expect(sources.map((s) => s.type)).toEqual(["diff"]);
    expect(sources[0].url).toMatch(/files#diff-[0-9a-f]{64}$/);
    expect(coverage.warnings.join(" ")).toMatch(/no description/);
    expect(coverage.warnings.join(" ")).toMatch(/Not verified/);
  });

  it("maps 404 to private or unavailable", async () => {
    const gh = createGitHubClient({ fetchImpl: fakeFetch({}) });
    await expect(collectSources(gh, { owner: "o", repo: "r", number: 2 })).rejects.toMatchObject({ code: "unavailable" });
  });
});
