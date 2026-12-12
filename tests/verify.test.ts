import { describe, expect, it } from "vitest";
import { verifyBrief } from "@/domain/brief/verify";
import type { RawBrief, Source } from "@/domain/types";

const src = (id: string, type: Source["type"], excerpt: string): Source => ({ id, type, title: id, excerpt, truncated: false, url: null });

const empty: RawBrief = {
  change: { problem: { text: "p", citations: [] }, behaviorChanges: [], feedback: [] },
  prerequisites: [],
  repoPatterns: { items: [] },
  teamProcess: { rules: [], prSpecificRequests: [] },
  start: { readingOrder: [], nextAction: { kind: "review_path", text: "x", citations: [] } },
};

describe("verifyBrief", () => {
  it("drops unknown sources and unverifiable quotes", () => {
    const sources = [src("S1", "pr_description", "Fixes the  login\nbug on Safari.")];
    const b = verifyBrief(
      { ...empty, change: { ...empty.change, problem: { text: "p", citations: [{ sourceId: "S1", quote: "login bug" }, { sourceId: "S9" }, { sourceId: "s1", quote: "made up" }] } } },
      sources,
    );
    expect(b.change.problem.citations).toEqual([{ sourceId: "S1", quote: "login bug" }, { sourceId: "S1" }]);
    expect(b.change.problem.unsupported).toBe(false);
  });

  it("never reports review feedback on a sparse PR with no discussion", () => {
    const sources = [src("S1", "diff", "+ a")];
    const b = verifyBrief({ ...empty, change: { ...empty.change, feedback: [{ text: "x", status: "resolved", citations: [{ sourceId: "S1" }] }] } }, sources);
    expect(b.change.feedback).toEqual([]);
  });

  it("downgrades unsupported 'resolved' and requires discussion sources", () => {
    const sources = [src("S1", "diff", "+ a"), src("S2", "review_summary", "please fix")];
    const b = verifyBrief(
      {
        ...empty,
        change: {
          ...empty.change,
          feedback: [
            { text: "from diff", status: "resolved", citations: [{ sourceId: "S1" }] },
            { text: "from review", status: "open", citations: [{ sourceId: "S2" }] },
          ],
        },
      },
      sources,
    );
    expect(b.change.feedback.map((f) => f.text)).toEqual(["from review"]);
  });

  it("marks team rules Not verified without README/CONTRIBUTING", () => {
    const sources = [src("S1", "diff", "+ a")];
    const b = verifyBrief({ ...empty, teamProcess: { rules: [{ text: "Use pnpm", citations: [{ sourceId: "S1" }] }], prSpecificRequests: [] } }, sources);
    expect(b.teamProcess.docsRead).toBe(false);
    expect(b.teamProcess.rules[0]).toMatchObject({ verified: false, citations: [] });
  });
});
