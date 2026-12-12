import { beforeEach, describe, expect, it } from "vitest";
import { collectSources } from "@/domain/github/collectSources";
import { clearGitHubCache, createGitHubClient } from "@/domain/github/client";

function fakeFetch(routes: Record<string, unknown>): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const path = String(input).replace("https://api.github.com", "").split("?")[0];
    if (path in routes) return new Response(JSON.stringify(routes[path]), { status: 200 });
    return new Response("{}", { status: 404 });
  }) as typeof fetch;
}

describe("collectSources", () => {
  beforeEach(() => clearGitHubCache());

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

  it("reads docs from raw files without using the API", async () => {
    const apiCalls: string[] = [];
    const gh = createGitHubClient({
      fetchImpl: (async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url === "https://raw.githubusercontent.com/o/r/main/CONTRIBUTING.md") return new Response("Run tests before pushing.");
        if (url.startsWith("https://raw.githubusercontent.com")) return new Response("404: Not Found", { status: 404 });
        apiCalls.push(url);
        return fakeFetch({
          "/repos/o/r/pulls/3": { title: "t", body: "A body that is long enough.", html_url: "https://github.com/o/r/pull/3", state: "open", merged_at: null, user: { login: "u" }, base: { ref: "main", repo: { default_branch: "main" } }, head: { ref: "x" }, changed_files: 0 },
          "/repos/o/r/pulls/3/files": [], "/repos/o/r/issues/3/comments": [], "/repos/o/r/pulls/3/reviews": [], "/repos/o/r/pulls/3/comments": [],
        })(input);
      }) as typeof fetch,
    });
    const { sources } = await collectSources(gh, { owner: "o", repo: "r", number: 3 });
    expect(sources.find((s) => s.type === "contributing")?.url).toBe("https://github.com/o/r/blob/main/CONTRIBUTING.md");
    expect(apiCalls).toHaveLength(5);
    // A second brief of the same PR is served from the cache.
    await collectSources(gh, { owner: "o", repo: "r", number: 3 });
    expect(apiCalls).toHaveLength(5);
  });

  it("explains a used-up rate limit and when it resets", async () => {
    const gh = createGitHubClient({
      fetchImpl: (async () => new Response("{}", { status: 403, headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1797071386" } })) as typeof fetch,
    });
    const err = await collectSources(gh, { owner: "o", repo: "r", number: 4 }).catch((e) => e);
    expect(err.toJSON()).toMatchObject({ code: "rate_limited", retryable: true, resetAt: new Date(1797071386 * 1000).toISOString() });
    expect(err.message).toMatch(/GITHUB_TOKEN/);
  });
});
