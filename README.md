# PR Brief

Paste a public GitHub pull request, get a contributor brief: the change, what to know, how the repo does it, how the team works, and where to start. Every claim links to an exact excerpt of the source it came from.

Built for Rack It Up 2026 (Developer Tools & Infra) from the MVP PRD.

## Run it

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY for live briefs
npm run dev                  # http://localhost:3000
```

- **Try an example** works with no keys and no network.
- **Live briefs** need `GEMINI_API_KEY` (free key: https://aistudio.google.com/apikey). Model is set by `GEMINI_MODEL` (default `gemini-flash-lite-latest`).
- No key handy? `LLM_PROVIDER=extractive` builds a cautious, quote-only draft without AI.
- Optional `GITHUB_TOKEN` raises GitHub's limit from 60 to 5,000 requests/hour.

```bash
npm run check   # typecheck + token lint + tests
npm run build && npm start
```

Deploy: any Node host. On Vercel, import the repo and add the env vars; nothing else is needed (no database).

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
