import type { BriefResult, Coverage, PrMeta, RawBrief, Source } from "../types";
import { verifyBrief } from "../brief/verify";

/**
 * Fictional sample. Works with zero network calls and has no fake links (url: null).
 * Every excerpt below is invented for illustration.
 */
const pr: PrMeta = {
  owner: "civic-tools",
  repo: "portal",
  number: 42,
  title: "Hide “Create report” when the user lacks permission",
  url: null,
  author: "sample-author",
  state: "open",
  baseRef: "main",
  headRef: "hide-create-report",
};

const sources: Source[] = [
  {
    id: "S1", type: "pr_description", title: "PR description", url: null, truncated: false, author: "sample-author",
    excerpt: `Users without the reports:create permission can still see the "Create report" button in the toolbar. Clicking it shows a 403 error page.

This PR hides the toolbar button unless the current user has reports:create. It uses the existing usePermission hook.

Testing: added a case to ReportsToolbar.test.tsx for a user without the permission.`,
  },
  {
    id: "S2", type: "diff", title: "src/reports/ReportsToolbar.tsx", path: "src/reports/ReportsToolbar.tsx", url: null, truncated: false,
    excerpt: `@@ -1,14 +1,18 @@
 import { Button } from "../ui/Button";
+import { usePermission } from "../auth/usePermission";

 export function ReportsToolbar({ onCreate }: Props) {
+  const canCreate = usePermission("reports:create");
   return (
     <Toolbar>
-      <Button onClick={onCreate}>Create report</Button>
+      {canCreate && <Button onClick={onCreate}>Create report</Button>}
       <ExportMenu />
     </Toolbar>
   );
 }`,
  },
  {
    id: "S3", type: "diff", title: "src/reports/ReportsToolbar.test.tsx", path: "src/reports/ReportsToolbar.test.tsx", url: null, truncated: false,
    excerpt: `@@ -20,3 +20,12 @@ describe("ReportsToolbar", () => {
+  it("hides Create report without reports:create", () => {
+    renderWithUser(<ReportsToolbar onCreate={jest.fn()} />, { permissions: [] });
+    expect(screen.queryByRole("button", { name: "Create report" })).toBeNull();
+  });
 });`,
  },
  {
    id: "S4", type: "inline_review_comment", title: "Inline comment by @sample-reviewer on src/reports/ReportsToolbar.tsx:9", path: "src/reports/ReportsToolbar.tsx", url: null, truncated: false, author: "sample-reviewer",
    excerpt: `Nice. The empty state in ReportsEmptyState.tsx also renders a "Create your first report" button. Can you gate that one with the same permission so both entry points match?`,
  },
  {
    id: "S5", type: "review_summary", title: "Review by @sample-reviewer (changes requested)", url: null, truncated: false, author: "sample-reviewer",
    excerpt: `Approach looks right. Requesting changes only for the empty-state button (see inline comment). Please also add a test for it next to the toolbar test.`,
  },
  {
    id: "S6", type: "contributing", title: "CONTRIBUTING.md", path: "CONTRIBUTING.md", url: null, truncated: false,
    excerpt: `## Permissions
Never check roles directly in components. Use the usePermission hook from src/auth so permission names stay in one place.

## Tests
Every UI change needs a React Testing Library test. Use renderWithUser from test/utils to set permissions.

## Local setup
Run npm install, then npm run dev. Sign in with the seeded "viewer" account to test as a user without extra permissions.`,
  },
];

const raw: RawBrief = {
  change: {
    problem: {
      text: "Users without the reports:create permission see a “Create report” button that leads to a 403 error page.",
      citations: [{ sourceId: "S1", quote: "Clicking it shows a 403 error page." }],
    },
    behaviorChanges: [
      {
        text: "The toolbar’s “Create report” button now renders only when the user has reports:create.",
        citations: [{ sourceId: "S2", quote: "{canCreate && <Button onClick={onCreate}>Create report</Button>}" }],
      },
    ],
    feedback: [
      {
        text: "The empty-state “Create your first report” button still needs the same permission check.",
        status: "open",
        citations: [
          { sourceId: "S4", quote: "Can you gate that one with the same permission so both entry points match?" },
          { sourceId: "S5" },
        ],
      },
    ],
  },
  prerequisites: [
    {
      topic: "How conditional rendering works in React (cond && <El />)",
      level: "must",
      reason: "The whole fix is one conditional render in the toolbar.",
      citations: [{ sourceId: "S2", quote: "{canCreate && <Button onClick={onCreate}>Create report</Button>}" }],
    },
    {
      topic: "Querying absent elements with React Testing Library (queryByRole + toBeNull)",
      level: "helpful",
      reason: "The new test asserts the button is missing, which needs queryBy rather than getBy.",
      citations: [{ sourceId: "S3", quote: "toBeNull()" }],
    },
  ],
  repoPatterns: {
    items: [
      {
        name: "usePermission hook",
        kind: "helper",
        path: "src/auth/usePermission",
        note: "The repo checks permissions through this hook instead of reading roles in components.",
        citations: [{ sourceId: "S6", quote: "Use the usePermission hook from src/auth" }, { sourceId: "S2" }],
      },
      {
        name: "renderWithUser test helper",
        kind: "test",
        path: "test/utils",
        note: "Tests set the user’s permissions through this helper.",
        citations: [{ sourceId: "S3", quote: "renderWithUser(<ReportsToolbar onCreate={jest.fn()} />, { permissions: [] });" }],
      },
    ],
    firstFile: {
      path: "src/reports/ReportsToolbar.tsx",
      reason: "Small file that shows the full pattern: the hook plus the conditional render.",
      citations: [{ sourceId: "S2" }],
    },
  },
  teamProcess: {
    rules: [
      { text: "Check permissions with usePermission, never by role in components.", citations: [{ sourceId: "S6", quote: "Never check roles directly in components." }] },
      { text: "Every UI change needs a React Testing Library test.", citations: [{ sourceId: "S6", quote: "Every UI change needs a React Testing Library test." }] },
      { text: "Use the seeded “viewer” account to test as a user without extra permissions.", citations: [{ sourceId: "S6", quote: "Sign in with the seeded \"viewer\" account" }] },
    ],
    prSpecificRequests: [
      { text: "Gate the empty-state button with the same permission and add a test for it.", citations: [{ sourceId: "S5", quote: "Please also add a test for it next to the toolbar test." }] },
    ],
  },
  start: {
    readingOrder: [
      { label: "PR description", why: "States the bug and the intended fix.", citations: [{ sourceId: "S1" }] },
      { label: "src/reports/ReportsToolbar.tsx", why: "The one-line conditional that hides the button.", citations: [{ sourceId: "S2" }] },
      { label: "Review by @sample-reviewer", why: "Explains what is still missing.", citations: [{ sourceId: "S5" }, { sourceId: "S4" }] },
      { label: "src/reports/ReportsToolbar.test.tsx", why: "Shows how the repo tests permission-gated UI.", citations: [{ sourceId: "S3" }] },
    ],
    nextAction: {
      kind: "reproduce",
      text: "Sign in as the seeded “viewer” account and check both entry points (toolbar and empty state) to confirm which still shows a Create button.",
      citations: [{ sourceId: "S6", quote: "Sign in with the seeded \"viewer\" account" }, { sourceId: "S4" }],
    },
  },
};

const coverage: Coverage = {
  items: [
    { label: "PR description", status: "processed" },
    { label: "Changed files", status: "processed", detail: "2 of 2 files read" },
    { label: "Review summaries", status: "processed", detail: "1 read" },
    { label: "Inline review comments", status: "processed", detail: "1 read" },
    { label: "Conversation comments", status: "missing", detail: "None found" },
    { label: "README", status: "not_found", detail: "Not included in the sample" },
    { label: "CONTRIBUTING", status: "processed" },
  ],
  warnings: [],
};

export function getSampleBrief(): BriefResult {
  return {
    pr,
    sources,
    coverage,
    brief: verifyBrief(raw, sources),
    generator: "sample",
    isSample: true,
    generatedAt: new Date().toISOString(),
  };
}

export const SAMPLE_URL_LABEL = "civic-tools/portal #42 (fictional example)";
