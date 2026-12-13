import type { ThemeDefinition, ThemeTokens } from "../tokens";

/**
 * Default shadcn/ui look: the "neutral" base color, Geist type and a 0.625rem
 * radius, with a light and a dark variant. Values match ui.shadcn.com.
 * Geist is loaded in `src/app/layout.tsx` (the `geist` package), which defines
 * `--font-geist-sans` and `--font-geist-mono`.
 */
const light: ThemeTokens = {
  colorScheme: "light",
  color: {
    bg: "oklch(1 0 0)",
    surface: "oklch(1 0 0)",
    surfaceRaised: "oklch(1 0 0)",
    surfaceSunken: "oklch(0.97 0 0)",
    text: "oklch(0.145 0 0)",
    textMuted: "oklch(0.556 0 0)",
    textInverse: "oklch(0.985 0 0)",
    border: "oklch(0.922 0 0)",
    borderStrong: "oklch(0.922 0 0)",
    accent: "oklch(0.205 0 0)",
    accentHover: "oklch(0.269 0 0)",
    accentText: "oklch(0.985 0 0)",
    accentSoft: "oklch(0.97 0 0)",
    focus: "oklch(0.708 0 0)",
    info: "oklch(0.546 0.245 262.881)",
    infoSoft: "oklch(0.97 0.014 254.604)",
    success: "oklch(0.527 0.154 150.069)",
    successSoft: "oklch(0.982 0.018 155.826)",
    warning: "oklch(0.666 0.179 58.318)",
    warningSoft: "oklch(0.987 0.022 95.277)",
    danger: "oklch(0.577 0.245 27.325)",
    dangerSoft: "oklch(0.971 0.013 17.38)",
    highlight: "oklch(0.945 0.129 101.54)",
    overlay: "oklch(0 0 0 / 0.1)",
  },
  font: {
    body: 'var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif',
    heading: 'var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif',
    mono: 'var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
  fontSize: { xs: "0.75rem", sm: "0.875rem", md: "1rem", lg: "1.125rem", xl: "1.25rem", "2xl": "1.5rem", "3xl": "1.875rem" },
  fontWeight: { regular: "400", medium: "500", bold: "600", heading: "600" },
  lineHeight: { tight: "1.2", normal: "1.5", relaxed: "1.625" },
  letterSpacing: { heading: "-0.025em", label: "0" },
  labelCase: "none",
  space: { 0: "0", 1: "0.25rem", 2: "0.5rem", 3: "0.75rem", 4: "1rem", 5: "1.25rem", 6: "1.5rem", 8: "2rem", 10: "2.5rem", 12: "3rem" },
  // sm/md/lg match Tailwind's rounded-sm/md/lg when --radius is 0.625rem.
  radius: { sm: "6px", md: "8px", lg: "10px", pill: "9999px", base: "0.625rem" },
  borderWidth: { thin: "1px", thick: "2px" },
  shadow: {
    sm: "0 1px 2px 0 oklch(0 0 0 / 0.05)",
    md: "0 4px 6px -1px oklch(0 0 0 / 0.1), 0 2px 4px -2px oklch(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px oklch(0 0 0 / 0.1), 0 4px 6px -4px oklch(0 0 0 / 0.1)",
  },
  motion: { fast: "150ms", normal: "200ms", easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
  layout: { contentMax: "72rem", readingMax: "44rem", asideWidth: "26rem", sheetMaxHeight: "80vh" },
};

const dark: ThemeTokens = {
  ...light,
  colorScheme: "dark",
  color: {
    bg: "oklch(0.145 0 0)",
    surface: "oklch(0.205 0 0)",
    surfaceRaised: "oklch(0.205 0 0)",
    surfaceSunken: "oklch(0.269 0 0)",
    text: "oklch(0.985 0 0)",
    textMuted: "oklch(0.708 0 0)",
    textInverse: "oklch(0.145 0 0)",
    border: "oklch(1 0 0 / 10%)",
    borderStrong: "oklch(1 0 0 / 15%)",
    accent: "oklch(0.922 0 0)",
    accentHover: "oklch(0.87 0 0)",
    accentText: "oklch(0.205 0 0)",
    accentSoft: "oklch(0.269 0 0)",
    focus: "oklch(0.556 0 0)",
    info: "oklch(0.707 0.165 254.624)",
    infoSoft: "oklch(0.282 0.091 267.935)",
    success: "oklch(0.792 0.209 151.711)",
    successSoft: "oklch(0.266 0.065 152.934)",
    warning: "oklch(0.828 0.189 84.429)",
    warningSoft: "oklch(0.279 0.077 45.635)",
    danger: "oklch(0.704 0.191 22.216)",
    dangerSoft: "oklch(0.258 0.092 26.042)",
    highlight: "oklch(0.476 0.114 61.907)",
    overlay: "oklch(0 0 0 / 0.5)",
  },
  shadow: {
    sm: "0 1px 2px 0 oklch(0 0 0 / 0.3)",
    md: "0 4px 6px -1px oklch(0 0 0 / 0.4), 0 2px 4px -2px oklch(0 0 0 / 0.4)",
    lg: "0 10px 15px -3px oklch(0 0 0 / 0.5), 0 4px 6px -4px oklch(0 0 0 / 0.5)",
  },
};

export const shadcn: ThemeDefinition = {
  id: "shadcn",
  label: "Default",
  tokens: light,
  dark,
};
