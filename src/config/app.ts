/**
 * App-level presentation config. Swap the look without touching features:
 * - `defaultTheme`: any id from `src/theme/themes`.
 * - `defaultLayout`: any id from `src/layouts` registry.
 * - `showAppearanceSwitcher`: shows the theme/layout picker in the header (handy while the design is in flux).
 */
export const appConfig = {
  defaultTheme: "paper",
  defaultLayout: "split",
  showAppearanceSwitcher: true,
  storageKey: "pr-brief:appearance",
} as const;
