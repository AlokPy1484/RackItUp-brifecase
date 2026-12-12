import type { Brief, Citation, RawBrief, RawCitation, Source, SourceType, Supported } from "../types";
import { findQuote } from "./quote";

const DISCUSSION: SourceType[] = ["conversation_comment", "review_summary", "inline_review_comment"];
const DOCS: SourceType[] = ["readme", "contributing"];

/**
 * Turns raw model output into a Brief we can stand behind:
 * - drops citations to sources that weren't supplied
 * - keeps a quote only if it appears verbatim in the source excerpt
 * - flags items with no valid citation as `unsupported`
 * - never reports review status or team rules without matching evidence
 */
export function verifyBrief(raw: RawBrief, sources: Source[]): Brief {
  const byId = new Map(sources.map((s) => [s.id, s]));
  const hasDiscussion = sources.some((s) => DISCUSSION.includes(s.type));
  const docsRead = sources.some((s) => DOCS.includes(s.type));

  const check = (cs: RawCitation[] | undefined, allowed?: SourceType[]): Citation[] => {
    const seen = new Set<string>();
    const out: Citation[] = [];
    for (const c of cs ?? []) {
      const id = c.sourceId?.trim().toUpperCase();
      const src = id ? byId.get(id) : undefined;
      if (!src) continue;
      if (allowed && !allowed.includes(src.type)) continue;
      const quote = c.quote && findQuote(src.excerpt, c.quote) ? c.quote.trim() : undefined;
      const key = `${id}|${quote ?? ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ sourceId: id, ...(quote ? { quote } : {}) });
    }
    return out;
  };
  const sup = (cs: RawCitation[] | undefined, allowed?: SourceType[]): Supported => {
    const citations = check(cs, allowed);
    return { citations, unsupported: citations.length === 0 };
  };
  const nonEmpty = <T extends { text?: string }>(x: T) => !("text" in x) || (x.text ?? "").trim().length > 0;

  // Feedback/PR requests must come from discussion sources; otherwise drop rather than invent.
  const feedback = hasDiscussion
    ? raw.change.feedback
        .filter(nonEmpty)
        .map((f) => {
          const s = sup(f.citations, DISCUSSION);
          // "resolved" needs support; otherwise downgrade to unknown.
          const status = f.status === "resolved" && s.unsupported ? "unknown" : f.status;
          return { text: f.text, status, ...s };
        })
        .filter((f) => !f.unsupported)
    : [];

  const prSpecificRequests = hasDiscussion
    ? raw.teamProcess.prSpecificRequests
        .filter(nonEmpty)
        .map((r) => ({ text: r.text, ...sup(r.citations, DISCUSSION) }))
        .filter((r) => !r.unsupported)
    : [];

  const rules = raw.teamProcess.rules.filter(nonEmpty).map((r) => {
    const s = sup(r.citations, DOCS);
    return { text: r.text, verified: !s.unsupported, ...s };
  });

  return {
    change: {
      problem: { text: raw.change.problem.text, ...sup(raw.change.problem.citations) },
      behaviorChanges: raw.change.behaviorChanges.filter(nonEmpty).map((b) => ({ text: b.text, ...sup(b.citations) })),
      feedback,
    },
    prerequisites: raw.prerequisites.map((p) => ({ topic: p.topic, level: p.level, reason: p.reason, ...sup(p.citations) })),
    repoPatterns: {
      items: raw.repoPatterns.items.map((i) => ({ name: i.name, kind: i.kind, path: i.path, note: i.note, ...sup(i.citations) })),
      firstFile: raw.repoPatterns.firstFile
        ? (() => {
            const s = sup(raw.repoPatterns.firstFile!.citations);
            // Only point to a first file when the evidence supports it.
            return s.unsupported ? undefined : { path: raw.repoPatterns.firstFile!.path, reason: raw.repoPatterns.firstFile!.reason, ...s };
          })()
        : undefined,
    },
    teamProcess: { rules, prSpecificRequests, docsRead },
    start: {
      readingOrder: raw.start.readingOrder.map((r) => ({ label: r.label, why: r.why, ...sup(r.citations) })),
      nextAction: { kind: raw.start.nextAction.kind, text: raw.start.nextAction.text, ...sup(raw.start.nextAction.citations) },
    },
  };
}
