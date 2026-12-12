import { createHash } from "node:crypto";
import type { Coverage, CoverageItem, PrMeta, Source, StageId } from "../types";
import type { GitHubClient } from "./client";
import type { PrRef } from "./parseUrl";
import { limits } from "../limits";

type StageCb = (stage: StageId, status: "active" | "done" | "partial", detail?: string) => void;

/* GitHub API response shapes (only the fields we use). */
interface GhUser { login: string }
interface GhPull {
  title: string; body: string | null; html_url: string; state: "open" | "closed"; merged_at: string | null;
  user: GhUser | null; base: { ref: string; repo: { default_branch: string } }; head: { ref: string };
  changed_files: number; comments: number; review_comments: number;
}
interface GhFile { filename: string; status: string; additions: number; deletions: number; patch?: string }
interface GhIssueComment { id: number; body: string | null; html_url: string; user: GhUser | null }
interface GhReview { id: number; body: string | null; html_url: string; user: GhUser | null; state: string }
interface GhReviewComment { id: number; body: string; html_url: string; user: GhUser | null; path: string; diff_hunk?: string; line?: number | null; in_reply_to_id?: number }
interface GhContent { content?: string; encoding?: string; html_url: string; path: string }

export function clip(text: string, max: number): { text: string; truncated: boolean } {
  if (text.length <= max) return { text, truncated: false };
  return { text: text.slice(0, max), truncated: true };
}

const BOT = /\[bot\]$/;

export async function collectSources(gh: GitHubClient, ref: PrRef, onStage: StageCb = () => {}) {
  const base = `/repos/${ref.owner}/${ref.repo}`;
  const sources: Source[] = [];
  const items: CoverageItem[] = [];
  const warnings: string[] = [];
  const add = (s: Omit<Source, "id">) => {
    const src = { ...s, id: `S${sources.length + 1}` } as Source;
    sources.push(src);
    return src;
  };

  /* 1. PR ------------------------------------------------------------ */
  onStage("pr", "active");
  const pull = (await gh.get<GhPull>(`${base}/pulls/${ref.number}`))!;
  const pr: PrMeta = {
    owner: ref.owner,
    repo: ref.repo,
    number: ref.number,
    title: pull.title,
    url: pull.html_url,
    author: pull.user?.login ?? "unknown",
    state: pull.merged_at ? "merged" : pull.state,
    baseRef: pull.base.ref,
    headRef: pull.head.ref,
  };
  const body = (pull.body ?? "").trim();
  if (body) {
    const c = clip(body, limits.maxBodyChars);
    add({ type: "pr_description", title: "PR description", excerpt: c.text, truncated: c.truncated, url: pull.html_url, author: pr.author });
    items.push({ label: "PR description", status: c.truncated ? "partial" : "processed" });
  } else {
    items.push({ label: "PR description", status: "missing", detail: "The PR has no description." });
    warnings.push("The PR has no description, so the brief relies on the diff and comments.");
  }
  onStage("pr", "done");

  /* 2. Files ----------------------------------------------------------- */
  onStage("files", "active");
  const files = (await gh.get<GhFile[]>(`${base}/pulls/${ref.number}/files?per_page=${limits.perPage}`)) ?? [];
  const used = files.slice(0, limits.maxFiles);
  let clippedPatches = 0;
  for (const f of used) {
    const anchor = createHash("sha256").update(f.filename).digest("hex");
    const patch = f.patch ?? "";
    const c = clip(patch, limits.maxPatchChars);
    if (c.truncated) clippedPatches++;
    add({
      type: "diff",
      title: f.filename,
      path: f.filename,
      excerpt: patch ? c.text : `(${f.status}; no text diff available, e.g. binary or very large file)`,
      truncated: c.truncated || !patch,
      url: `${pull.html_url}/files#diff-${anchor}`,
    });
  }
  const totalFiles = pull.changed_files ?? files.length;
  const filesPartial = totalFiles > used.length || clippedPatches > 0;
  items.push({
    label: "Changed files",
    status: used.length === 0 ? "missing" : filesPartial ? "partial" : "processed",
    detail: `${used.length} of ${totalFiles} files read${clippedPatches ? `, ${clippedPatches} long diffs cut short` : ""}`,
  });
  if (totalFiles > used.length) warnings.push(`Only ${used.length} of ${totalFiles} changed files were read.`);
  if (clippedPatches) warnings.push(`${clippedPatches} long file diffs were cut short.`);
  onStage("files", filesPartial ? "partial" : "done", `${used.length} of ${totalFiles} files`);

  /* 3. Discussion ------------------------------------------------------ */
  onStage("discussion", "active");
  const [comments, reviews, inline] = await Promise.all([
    gh.get<GhIssueComment[]>(`/repos/${ref.owner}/${ref.repo}/issues/${ref.number}/comments?per_page=${limits.perPage}`),
    gh.get<GhReview[]>(`${base}/pulls/${ref.number}/reviews?per_page=${limits.perPage}`),
    gh.get<GhReviewComment[]>(`${base}/pulls/${ref.number}/comments?per_page=${limits.perPage}`),
  ]);

  const humanComments = (comments ?? []).filter((c) => c.body?.trim() && !BOT.test(c.user?.login ?? ""));
  const botSkipped = (comments ?? []).length - humanComments.length;
  for (const cm of humanComments.slice(0, limits.maxComments)) {
    const c = clip(cm.body!.trim(), limits.maxCommentChars);
    add({ type: "conversation_comment", title: `Comment by @${cm.user?.login ?? "unknown"}`, excerpt: c.text, truncated: c.truncated, url: cm.html_url, author: cm.user?.login });
  }

  // Keep reviews with text, plus bodiless approvals/change requests (their state is real evidence).
  const reviewsWithBody = (reviews ?? []).filter(
    (r) => !BOT.test(r.user?.login ?? "") && (r.body?.trim() || r.state === "APPROVED" || r.state === "CHANGES_REQUESTED"),
  );
  for (const r of reviewsWithBody.slice(0, limits.maxReviews)) {
    const text = r.body?.trim() || `(No summary text. Review state: ${r.state.toLowerCase().replace(/_/g, " ")}.)`;
    const c = clip(text, limits.maxCommentChars);
    add({
      type: "review_summary",
      title: `Review by @${r.user?.login ?? "unknown"} (${r.state.toLowerCase().replace(/_/g, " ")})`,
      excerpt: c.text, truncated: c.truncated, url: r.html_url, author: r.user?.login,
    });
  }

  const inlineList = (inline ?? []).filter((c) => c.body?.trim());
  for (const ic of inlineList.slice(0, limits.maxInlineComments)) {
    const c = clip(ic.body.trim(), limits.maxCommentChars);
    add({
      type: "inline_review_comment",
      title: `${ic.in_reply_to_id ? "Reply" : "Inline comment"} by @${ic.user?.login ?? "unknown"} on ${ic.path}${ic.line ? `:${ic.line}` : ""}`,
      excerpt: c.text, truncated: c.truncated, url: ic.html_url, author: ic.user?.login, path: ic.path,
    });
  }

  const cap = (label: string, got: number, max: number, totalHint?: number) => {
    const total = totalHint ?? got;
    const partial = got > max || got >= limits.perPage;
    items.push({
      label,
      status: got === 0 ? "missing" : partial ? "partial" : "processed",
      detail: got === 0 ? "None found" : `${Math.min(got, max)}${partial ? ` of ${got >= limits.perPage ? "100+" : total}` : ""} read`,
    });
    if (partial) warnings.push(`Not all ${label.toLowerCase()} were read.`);
  };
  cap("Conversation comments", humanComments.length, limits.maxComments);
  cap("Review summaries", reviewsWithBody.length, limits.maxReviews);
  cap("Inline review comments", inlineList.length, limits.maxInlineComments);
  if (botSkipped > 0) items.push({ label: "Bot comments", status: "processed", detail: `${botSkipped} skipped` });
  const noDiscussion = humanComments.length + reviewsWithBody.length + inlineList.length === 0;
  if (noDiscussion) warnings.push("No review feedback was found, so review status is not reported.");
  onStage("discussion", "done");

  /* 4. Docs ------------------------------------------------------------ */
  onStage("docs", "active");
  const readDoc = async (paths: string[]) => {
    for (const p of paths) {
      const doc = await gh.get<GhContent>(`${base}/contents/${p}`, { allow404: true });
      if (doc?.content && doc.encoding === "base64") {
        return { text: Buffer.from(doc.content, "base64").toString("utf8"), url: doc.html_url, path: doc.path };
      }
    }
    return null;
  };
  const readme = await (async () => {
    const r = await gh.get<GhContent>(`${base}/readme`, { allow404: true });
    if (r?.content && r.encoding === "base64") return { text: Buffer.from(r.content, "base64").toString("utf8"), url: r.html_url, path: r.path };
    return null;
  })();
  const contributing = await readDoc(["CONTRIBUTING.md", ".github/CONTRIBUTING.md", "docs/CONTRIBUTING.md", "CONTRIBUTING.rst", "CONTRIBUTING"]);

  for (const [doc, type, label] of [
    [readme, "readme", "README"],
    [contributing, "contributing", "CONTRIBUTING"],
  ] as const) {
    if (doc) {
      const c = clip(doc.text.trim(), limits.maxDocChars);
      add({ type, title: doc.path, excerpt: c.text, truncated: c.truncated, url: doc.url, path: doc.path });
      items.push({ label, status: c.truncated ? "partial" : "processed", detail: c.truncated ? "Only the beginning was read" : undefined });
      if (c.truncated) warnings.push(`Only the beginning of ${doc.path} was read.`);
    } else {
      items.push({ label, status: "not_found", detail: "Not found in the repository" });
    }
  }
  if (!readme && !contributing) warnings.push("No README or CONTRIBUTING was found, so team rules are marked Not verified.");
  onStage("docs", readme && contributing ? "done" : "partial");

  const coverage: Coverage = { items, warnings };
  return { pr, sources, coverage };
}
