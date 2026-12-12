import type { RawBrief, Source } from "../types";
import type { BriefProvider } from "./provider";

/**
 * No-AI fallback. Builds a cautious brief by quoting sources directly.
 * Useful for local development without an API key; it never invents rules or status.
 */
function firstSentence(text: string, max = 220): string {
  const cleaned = text.replace(/<!--[\s\S]*?-->/g, "").replace(/[#>*_`]/g, "").replace(/\s+/g, " ").trim();
  const m = cleaned.match(/^(.{20,}?[.!?])\s/);
  const s = m ? m[1] : cleaned;
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

function quoteOf(s: Source): string | undefined {
  const line = s.excerpt.split("\n").map((l) => l.trim()).find((l) => l.length > 12 && !l.startsWith("@@"));
  if (!line) return undefined;
  return line.split(/\s+/).slice(0, 12).join(" ");
}

export const extractiveProvider: BriefProvider = {
  id: "extractive",
  async generate({ pr, sources }) {
    const desc = sources.find((s) => s.type === "pr_description");
    const diffs = sources.filter((s) => s.type === "diff");
    const discussion = sources.filter((s) => s.type === "review_summary" || s.type === "inline_review_comment" || s.type === "conversation_comment");
    const docs = sources.filter((s) => s.type === "contributing" || s.type === "readme");
    const tests = diffs.filter((d) => /(test|spec)/i.test(d.title));
    const c = (s: Source) => [{ sourceId: s.id, quote: quoteOf(s) }];

    const brief: RawBrief = {
      change: {
        problem: desc
          ? { text: firstSentence(desc.excerpt), citations: c(desc) }
          : { text: `"${pr.title}" (no description provided).`, citations: [] },
        behaviorChanges: diffs.slice(0, 4).map((d) => ({ text: `Changes ${d.title}.`, citations: [{ sourceId: d.id }] })),
        feedback: discussion.filter((d) => d.type !== "conversation_comment").slice(0, 4).map((d) => ({
          text: firstSentence(d.excerpt),
          status: "unknown" as const,
          citations: c(d),
        })),
      },
      prerequisites: [],
      repoPatterns: {
        items: [...tests, ...diffs.filter((d) => !tests.includes(d))].slice(0, 4).map((d) => ({
          name: d.title.split("/").pop() ?? d.title,
          kind: tests.includes(d) ? ("test" as const) : ("other" as const),
          path: d.path,
          note: tests.includes(d) ? "Test touched by this PR." : "File changed by this PR.",
          citations: [{ sourceId: d.id }],
        })),
        firstFile: diffs[0] ? { path: diffs[0].title, reason: "First file in the diff.", citations: [{ sourceId: diffs[0].id }] } : undefined,
      },
      teamProcess: {
        rules: docs.filter((d) => d.type === "contributing").slice(0, 1).map((d) => ({
          text: `Read ${d.title} before contributing.`,
          citations: [{ sourceId: d.id }],
        })),
        prSpecificRequests: [],
      },
      start: {
        readingOrder: [
          ...(desc ? [{ label: "PR description", why: "States the goal of the change.", citations: [{ sourceId: desc.id }] }] : []),
          ...diffs.slice(0, 2).map((d) => ({ label: d.title, why: "Core of the diff.", citations: [{ sourceId: d.id }] })),
          ...discussion.slice(0, 1).map((d) => ({ label: d.title, why: "Most recent feedback to understand.", citations: [{ sourceId: d.id }] })),
        ],
        nextAction: tests[0]
          ? { kind: "inspect_test", text: `Read ${tests[0].title} and run it locally to see what behavior it locks in.`, citations: [{ sourceId: tests[0].id }] }
          : diffs[0]
            ? { kind: "review_path", text: `Review ${diffs[0].title} and note one question about it.`, citations: [{ sourceId: diffs[0].id }] }
            : { kind: "review_path", text: "Open the PR's Files tab and skim the changes.", citations: [] },
      },
    };
    return brief;
  },
};
