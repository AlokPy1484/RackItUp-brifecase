# PR Brief

Paste a public GitHub pull request, get a contributor brief: the change, what to know, how the repo does it, how the team works, and where to start. Every claim links to an exact excerpt of the source it came from.

Built for Rack It Up 2026 (Developer Tools & Infra) from the MVP PRD.

## Who it's for

- **New contributors** who want to understand a PR before touching code: what changed, what to read first, where to start.
- **Reviewers and maintainers** onboarding someone onto a specific change, or working through a queue of them.
- **Judges and skeptics** who want to check the claims: every statement in a brief carries a citation to an exact excerpt of the source it came from.

It reads public GitHub repositories only, and it never posts, pushes or edits anything.

## Run it

Verified on macOS with Node.js 22.16.0 and npm 10.9.2. No database, no other services.

```bash
npm install
cp .env.example .env.local    # then put your own key in it; never commit this file
npm run dev                   # http://localhost:3000
```

Then paste a PR URL, or click **Try an example** — the example brief is built from fixed local data in `src/domain/sample/`, so it needs no keys and no network.

### Environment variables

`.env.example` lists every variable. Copy it to `.env.local` (git-ignored) and use your own values; no real keys belong in the repo.

| Variable | Required? | What it does |
|---|---|---|
| `GEMINI_API_KEY` | **Required for live briefs** | Your own key from https://aistudio.google.com/apikey. Without it, live briefs return a `not_configured` error and only the example works. |
| `GITHUB_TOKEN` | Optional (strongly recommended) | Raises GitHub's limit from 60 to 5,000 requests/hour. Fine-grained token, public repositories, no extra permissions. |
| `LLM_PROVIDER` | Optional | `gemini` (default) or `extractive`. `extractive` builds a cautious, quote-only draft with no AI key and no AI calls. |
| `GEMINI_MODEL` | Optional | Model id. Default `gemini-flash-lite-latest`. |
| `GEMINI_FALLBACK_MODELS` | Optional | Comma-separated models tried if the main one is overloaded or out of quota. Default `gemini-flash-latest`. |
| `AI_FALLBACK` | Optional | `extractive` (default) returns a quote-only draft when every model fails; `off` returns the error instead. |

The test suite needs no keys and no network.

### Try a real PR

Public, merged, and with real discussion and review history:

```
https://github.com/expressjs/express/pull/5595
```

Deploy: any Node host. On Vercel, import the repo and add the env vars; nothing else is needed (no database).

## Tests

Vitest (`vitest.config.mts`, tests in `tests/`). The suite swaps GitHub and the AI provider for fakes, so it makes no network calls.

```bash
npm test                                   # whole suite
npx vitest run tests/markdown.test.ts      # one file
npm run check                              # typecheck + token lint + tests
npm run build && npm start                 # production build
```

`tests/markdown.test.ts` covers the Markdown export end to end: a fixed brief holding a GitHub evidence URL goes through the real exporter (`briefToMarkdown`), and the exported Markdown must still carry that URL as the clickable source link.

## Changing the look and feel

The design is meant to change. Everything visual lives in three swappable layers, and feature code never hardcodes styles.

| Want to change… | Edit | Notes |
|---|---|---|
| Colors, fonts, spacing, radii, shadows, motion | `src/theme/themes/*.ts` | Each theme fills the `ThemeTokens` contract in `src/theme/tokens.ts`. Tokens become CSS variables (`--color-accent`, `--space-4`, …). |
| Add a whole new theme | new file in `src/theme/themes/`, register in `themes/index.ts` | `paper`, `midnight` and `terminal` are included to show how far one token set can move the look. |
| Default theme / layout, hide the switcher | `src/config/app.ts` | `showAppearanceSwitcher: false` for production. |
| Where things sit on screen | `src/layouts/` | Layouts receive slots (`header`, `main`, `evidence`) and decide placement. `split` pins evidence beside the brief; `focus` is one column with a drawer. Add one and register it in `layouts/registry.ts`. |
| Page chrome (top bar, footer) | `src/layouts/AppShell.tsx` | |
| Buttons, chips, cards, sheets… | `src/ui/` | Presentational primitives. Restyle or replace one and every screen follows. |
| Wording | `src/content/strings.ts` | All user-facing copy. |

Guardrail: `npm run check:tokens` fails if any file outside `src/theme` hardcodes a color.

## Architecture

```
src/
  theme/        design tokens + themes → CSS variables
  ui/           presentational primitives (no data, no domain types)
  layouts/      swappable page/brief layouts (slot-based)
  features/     screens composed from ui + layouts (form, progress, brief, evidence, appearance)
  hooks/        client state (useBriefFlow streams progress from the API)
  content/      user-facing strings
  config/       presentation config
  domain/       pure business logic, no React
    github/     URL parsing, read-only REST client, source collection + coverage
    llm/        provider interface, Gemini (structured JSON), extractive fallback, prompt
    brief/      citation verification, Markdown export, quote matching, pipeline
    sample/     fictional civic-tools/portal #42 sample (no links, no network)
  app/          Next.js routes: page + POST /api/brief (NDJSON stream)
```

### How trust is enforced

- Sources are fetched once and given ids (`S1…`). The model can only cite those ids; unknown ids are dropped.
- A quote is kept only if it appears verbatim in the source, so the evidence view always shows the real excerpt, never a regenerated one.
- Review feedback and PR-specific requests must cite review/comment sources, or they're dropped. “Resolved” without support becomes “Status unknown”.
- Team rules must cite README/CONTRIBUTING, otherwise they're labeled **Not verified**.
- Coverage lists what was read, cut short, or missing, and the Markdown export keeps those warnings.
- PR text is wrapped as untrusted `<source>` material in the prompt. The app is read-only: it never posts, pushes or edits.

### Swapping the model

Implement `BriefProvider` (`src/domain/llm/provider.ts`) and return it from `getProvider()` in `src/domain/llm/index.ts`. The output is validated with the zod schema in `src/domain/types.ts` either way.
