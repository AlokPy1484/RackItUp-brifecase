import { describe, expect, it } from "vitest";
import { briefToMarkdown } from "@/domain/brief/markdown";
import type { BriefResult } from "@/domain/types";

/* Fixed brief, no network: one evidence source with a real-looking GitHub URL. */
const EVIDENCE_URL = "https://github.com/expressjs/express/pull/5595/files#diff-9c3a1b7f2a4e5d6c7b8a9f0e1d2c3b4a";

const result: BriefResult = {
  pr: {
    owner: "expressjs",
    repo: "express",
    number: 5595,
    title: "Fix res.clearCookie with a custom path",
    url: "https://github.com/expressjs/express/pull/5595",
    author: "contributor",
    state: "open",
    baseRef: "master",
    headRef: "clear-cookie-path",
  },
  sources: [
    {
      id: "S1",
      type: "diff",
      title: "lib/response.js",
      path: "lib/response.js",
      excerpt: "@@ -1010,7 +1010,7 @@ res.clearCookie = function clearCookie(name, options) {",
      truncated: false,
      url: EVIDENCE_URL,
    },
  ],
  brief: {
    change: {
      problem: {
        text: "Clearing a cookie set with a custom path leaves the old cookie in place.",
        citations: [{ sourceId: "S1" }],
        unsupported: false,
      },
      behaviorChanges: [],
      feedback: [],
    },
    prerequisites: [],
    repoPatterns: { items: [] },
    teamProcess: { rules: [], prSpecificRequests: [], docsRead: true },
    start: {
      readingOrder: [],
      nextAction: { kind: "review_path", text: "Read the changed function.", citations: [{ sourceId: "S1" }], unsupported: false },
    },
  },
  coverage: { items: [], warnings: [] },
  generator: "sample",
  isSample: false,
  generatedAt: "2026-01-01T00:00:00.000Z",
};

describe("briefToMarkdown", () => {
  it("keeps the clickable GitHub source link in the exported Markdown", () => {
    const md = briefToMarkdown(result);

    expect(md).toContain(EVIDENCE_URL);

    const sources = md.slice(md.indexOf("## Sources"));
    const sourceLine = sources.split("\n").find((line) => line.startsWith("- [S1]"));
    expect(sourceLine).toBeDefined();
    expect(sourceLine).toContain(`(${EVIDENCE_URL})`);
  });
});
