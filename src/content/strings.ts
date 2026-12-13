/** All user-facing copy in one place, so wording can change with the design. */
export const strings = {
  appName: "Briefcase",
  tagline: "Paste a public GitHub pull request. Get a reading plan with evidence and a practical next step.",
  appearance: {
    mode: "Light or dark mode",
    modes: { light: "Light", dark: "Dark", system: "System" },
  },
  form: {
    label: "GitHub pull request URL",
    placeholder: "Paste a GitHub pull request URL…",
    hint: "Public pull requests only. No sign-in needed.",
    submit: "Generate brief",
    example: "Try an example",
  },
  /** Start page. */
  home: {
    heading: "Read any pull request in minutes",
    readOnly: "Read-only, never posts to GitHub",
    getStarted: "Get started",
    comingSoon: "Coming soon",
    cards: {
      walkthrough: { title: "Take the walkthrough", meta: "Tour" },
      guide: { title: "How to use it", meta: "Guide" },
      video: { title: "Watch the intro", meta: "Video" },
    },
  },
  progress: {
    title: "Building your brief",
    stepOf: (n: number, total: number) => `Step ${n} of ${total}`,
    allDone: "Finishing up",
    stagesLabel: "Progress",
    cancel: "Cancel",
    status: { pending: "Waiting", active: "Running", done: "Done", partial: "Done with gaps" },
    resultLabel: "Result",
    waiting: "Starts when the previous step finishes.",
    /** What each stage is doing, shown when its trace row is expanded. */
    stages: {
      pr: {
        doing: "Fetching the pull request's title, description, author, state and branches from the GitHub API.",
        partial: "Some pull request details couldn't be read.",
      },
      files: {
        doing: "Reading the diff of each changed file. Very long patches are trimmed so the brief stays focused.",
        partial: "Some files were skipped or trimmed, so the brief may miss part of the change.",
      },
      discussion: {
        doing: "Collecting review summaries, inline review comments and conversation comments.",
        partial: "Some comments or reviews couldn't be read.",
      },
      docs: {
        doing: "Looking for README and CONTRIBUTING, so team rules are cited instead of guessed.",
        partial: "README or CONTRIBUTING wasn't found. Rules without a source will be marked Not verified.",
      },
      generate: {
        doing: "Sending only the collected sources to the model and asking for a structured brief that cites them by id (S1, S2, …).",
        partial: "The AI model was unavailable, so this is a simpler draft built only from quotes.",
      },
      verify: {
        doing: "Checking every quote appears word for word in its source. Claims that fail are dropped or marked No source.",
        partial: "Some citations couldn't be checked.",
      },
    },
  },
  error: {
    title: "Couldn't build the brief",
    retry: "Retry",
    example: "Try an example",
    different: "Use a different link",
    resetsAt: "The limit resets at",
  },
  brief: {
    sampleBadge: "Sample",
    sampleNote: "Fictional example. Excerpts are illustrative and have no real links.",
    copy: "Copy as Markdown",
    copyMenu: "More copy options",
    copyLink: "Copy link to pull request",
    linkCopied: "Link copied",
    copied: "Copied to clipboard",
    copyFailed: "Couldn't copy. Your browser blocked clipboard access.",
    newBrief: "New brief",
    viewOnGitHub: "View on GitHub",
    coverageTitle: "What was read",
    coverageWarningsTitle: "Partial coverage",
    noSource: "No source",
    noSourceHint: "No supplied source backs this item. Treat it as a suggestion.",
    sections: {
      change: { title: "The change", problem: "Problem", behavior: "What behavior changes", feedback: "Review feedback", noFeedback: "No review feedback was found in the sources read, so no review status is reported." },
      know: { title: "What to know", empty: "No specific prerequisites identified.", must: "Must know", helpful: "Helpful" },
      repo: { title: "How this repo does it", firstFile: "Good first file", empty: "No clear repository patterns in the sources read." },
      team: { title: "How this team works", rules: "Repository rules", requests: "Requests specific to this PR", noDocs: "No README or CONTRIBUTING was read, so any rules are marked Not verified.", notVerified: "Not verified", noRules: "No setup or contribution rules found.", noRequests: "No PR-specific requests found." },
      start: { title: "Where to start", reading: "Reading order", next: "Your next step" },
    },
    feedbackStatus: { open: "Needs attention", resolved: "Resolved", unknown: "Status unknown" },
    actionKind: { reproduce: "Reproduce", inspect_test: "Inspect a test", review_path: "Review a path" },
  },
  evidence: {
    regionLabel: "Evidence",
    title: "Evidence",
    close: "Close",
    openOriginal: "Open original on GitHub",
    excerpt: "Excerpt",
    sampleNoLink: "Sample excerpt. No original link.",
    truncated: "Excerpt was cut short; the original is longer.",
    quoteNotHighlighted: "Cited as a whole source (no specific quote).",
    otherSources: "Other sources cited here",
    allSources: "All sources",
  },
} as const;
