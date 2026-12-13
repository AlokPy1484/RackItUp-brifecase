import type { ThemeDefinition, ThemeTokens } from "./tokens";

function kebab(s: string): string {
  return s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/**
 * The shadcn/ui variable names, filled from our tokens so every theme
 * (not just the default) drives the shadcn components in `src/components/ui`.
 * `src/app/globals.css` maps these to Tailwind colors (bg-background, text-muted-foreground…).
 */
function shadcnVars(t: ThemeTokens): Record<string, string> {
  const c = t.color;
  return {
    "--background": c.bg,
    "--foreground": c.text,
    "--card": c.surface,
    "--card-foreground": c.text,
    "--popover": c.surfaceRaised,
    "--popover-foreground": c.text,
    "--primary": c.accent,
    "--primary-foreground": c.accentText,
    "--secondary": c.surfaceSunken,
    "--secondary-foreground": c.text,
    "--muted": c.surfaceSunken,
    "--muted-foreground": c.textMuted,
    "--accent": c.surfaceSunken,
    "--accent-foreground": c.text,
    "--destructive": c.danger,
    "--border": c.border,
    "--input": c.borderStrong,
    "--ring": c.focus,
    "--success": c.success,
    "--warning": c.warning,
    "--info": c.info,
    "--highlight": c.highlight,
    "--overlay": c.overlay,
    "--radius": t.radius.base,
  };
}

/**
 * Flattens tokens into CSS custom properties:
 *   color.surfaceRaised -> --color-surface-raised
 *   space.4             -> --space-4
 *   colorScheme         -> --color-scheme
 * plus the shadcn names (--background, --primary, --radius…).
 */
export function tokensToCssVars(tokens: ThemeTokens): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (obj: Record<string, unknown>, prefix: string) => {
    for (const [key, value] of Object.entries(obj)) {
      const name = prefix ? `${prefix}-${kebab(key)}` : kebab(key);
      if (value && typeof value === "object") walk(value as Record<string, unknown>, name);
      else out[`--${name}`] = String(value);
    }
  };
  walk(tokens as unknown as Record<string, unknown>, "");
  return { ...out, ...shadcnVars(tokens) };
}

function block(selector: string, tokens: ThemeTokens): string {
  const vars = Object.entries(tokensToCssVars(tokens))
    .map(([k, v]) => `${k}:${v};`)
    .join("");
  return `${selector}{${vars}color-scheme:${tokens.colorScheme};}`;
}

/**
 * Builds one stylesheet with a `[data-theme="id"]` block per theme. The default theme also applies to `:root`.
 * A theme with a `dark` variant also gets a `[data-theme="id"].dark` block.
 */
export function buildThemeStylesheet(themes: ThemeDefinition[], defaultId: string): string {
  return themes
    .flatMap((t) => {
      const selector = t.id === defaultId ? `:root,[data-theme="${t.id}"]` : `[data-theme="${t.id}"]`;
      const out = [block(selector, t.tokens)];
      if (t.dark) out.push(block(`[data-theme="${t.id}"].dark`, t.dark));
      return out;
    })
    .join("\n");
}
