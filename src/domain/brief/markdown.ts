import type { BriefResult, Citation, Source, SourceType } from "../types";

export const SOURCE_TYPE_LABEL: Record<SourceType, string> = {
  pr_description: "PR description",
  diff: "Diff",
  conversation_comment: "Comment",
  review_summary: "Review",
  inline_review_comment: "Inline review",
  readme: "README",
  contributing: "CONTRIBUTING",
};

const ACTION_LABEL = { reproduce: "Reproduce", inspect_test: "Inspect a test", review_path: "Review a path" } as const;

/** Markdown export. Keeps citations, source links and coverage warnings. */
export function briefToMarkdown(r: BriefResult): string {
  const { brief, pr, sources, coverage } = r;
  const cited = new Set<string>();
  const cite = (cs: Citation[], unsupported?: boolean) => {
    if (unsupported || cs.length === 0) return " _(no source)_";
    const ids = [...new Set(cs.map((c) => c.sourceId))];
    ids.forEach((id) => cited.add(id));
    return " " + ids.map((id) => `[${id}]`).join("");
  };
  const L: string[] = [];
  const title = `${pr.owner}/${pr.repo} #${pr.number}: ${pr.title}`;
  L.push(`# Contributor brief: ${title}`, "");
  if (r.isSample) L.push("> **Sample brief.** Fictional example; excerpts are illustrative and have no real links.", "");
  if (pr.url) L.push(`Pull request: ${pr.url}`, "");
  if (coverage.warnings.length) {
    L.push("> **Coverage warnings**");
    coverage.warnings.forEach((w) => L.push(`> - ${w}`));
    L.push("");
  }

  L.push("## 1. The change", "", `**Problem.** ${brief.change.problem.text}${cite(brief.change.problem.citations, brief.change.problem.unsupported)}`, "");
  if (brief.change.behaviorChanges.length) {
    L.push("**What behavior changes**");
    brief.change.behaviorChanges.forEach((b) => L.push(`- ${b.text}${cite(b.citations, b.unsupported)}`));
    L.push("");
  }
  L.push("**Review feedback**");
  if (brief.change.feedback.length) {
    brief.change.feedback.forEach((f) => L.push(`- **${f.status === "open" ? "Needs attention" : f.status === "resolved" ? "Resolved" : "Status unknown"}:** ${f.text}${cite(f.citations)}`));
  } else L.push("- No review feedback found in the sources read.");
  L.push("");

  L.push("## 2. What to know", "");
  if (brief.prerequisites.length) {
    brief.prerequisites.forEach((p) => L.push(`- **${p.level === "must" ? "Must know" : "Helpful"}: ${p.topic}.** ${p.reason}${cite(p.citations, p.unsupported)}`));
  } else L.push("- Nothing specific identified.");
  L.push("");

  L.push("## 3. How this repo does it", "");
  if (brief.repoPatterns.firstFile) {
    const f = brief.repoPatterns.firstFile;
    L.push(`**Good first file:** \`${f.path}\`. ${f.reason}${cite(f.citations)}`, "");
  }
  if (brief.repoPatterns.items.length) {
    brief.repoPatterns.items.forEach((i) => L.push(`- **${i.name}**${i.path ? ` (\`${i.path}\`)` : ""}, ${i.kind}: ${i.note}${cite(i.citations, i.unsupported)}`));
  } else L.push("- No clear repository patterns in the sources read.");
  L.push("");

  L.push("## 4. How this team works", "");
  if (!brief.teamProcess.docsRead) L.push("_No README or CONTRIBUTING was read; any rules below are Not verified._", "");
  L.push("**Repository rules**");
  if (brief.teamProcess.rules.length) {
    brief.teamProcess.rules.forEach((x) => L.push(`- ${x.verified ? "" : "**Not verified:** "}${x.text}${x.verified ? cite(x.citations) : ""}`));
  } else L.push("- None found.");
  L.push("", "**Requests specific to this PR**");
  if (brief.teamProcess.prSpecificRequests.length) {
    brief.teamProcess.prSpecificRequests.forEach((x) => L.push(`- ${x.text}${cite(x.citations)}`));
  } else L.push("- None found.");
  L.push("");

  L.push("## 5. Where to start", "");
  brief.start.readingOrder.forEach((s, i) => L.push(`${i + 1}. **${s.label}.** ${s.why}${cite(s.citations, s.unsupported)}`));
  const na = brief.start.nextAction;
  L.push("", `**Next step (${ACTION_LABEL[na.kind]}):** ${na.text}${cite(na.citations, na.unsupported)}`, "");

  const used = sources.filter((s: Source) => cited.has(s.id));
  if (used.length) {
    L.push("## Sources", "");
    used.forEach((s) => L.push(`- [${s.id}] ${SOURCE_TYPE_LABEL[s.type]}: ${s.title}${s.url ? ` (${s.url})` : " (sample excerpt, no link)"}`));
    L.push("");
  }
  L.push(`_Generated ${new Date(r.generatedAt).toISOString().slice(0, 10)} by PR Brief. Read-only: nothing was posted to the PR._`);
  return L.join("\n");
}
