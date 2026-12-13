/**
 * App-level presentation config. Swap the look without touching features:
 * - `defaultTheme`: the theme, any id from `src/theme/themes` ("shadcn" is the default shadcn/ui look). There is no picker in the UI.
 * - `defaultMode`: "light" | "dark" | "system". Applies to themes that have a dark variant.
 * - `defaultBackground`: start page background, "animated" (React Bits Gradient ASCII) or "plain". There is no toggle in the UI.
 * - `guideUrl` / `introVideoUrl`: targets for the start page's "How to use" and "Intro video" cards. `null` shows them as "Coming soon".
 * - `showAppearanceSwitcher`: shows the light/dark mode menu in the header (handy while the design is in flux).
 */
export const appConfig = {
  defaultTheme: "shadcn",
  defaultMode: "system",
  showAppearanceSwitcher: true,
  storageKey: "pr-brief:appearance",
  defaultBackground: "animated" as "animated" | "plain",
  guideUrl: null as string | null,
  introVideoUrl: null as string | null,
} as const;

export type ColorMode = "light" | "dark" | "system";
