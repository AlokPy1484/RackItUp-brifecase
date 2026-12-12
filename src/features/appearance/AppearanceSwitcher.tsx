"use client";
import { Select, Stack } from "@/ui";
import { themes } from "@/theme";
import { layoutOptions } from "@/layouts/registry";
import { useAppearance } from "./AppearanceProvider";
import { strings } from "@/content/strings";

export function AppearanceSwitcher() {
  const { themeId, layoutId, setTheme, setLayout } = useAppearance();
  return (
    <Stack direction="row" gap={3} wrap align="center">
      <Select label={strings.appearance.theme} value={themeId} onChange={(e) => setTheme(e.target.value)} options={themes.map((t) => ({ value: t.id, label: t.label }))} />
      <Select label={strings.appearance.layout} value={layoutId} onChange={(e) => setLayout(e.target.value)} options={layoutOptions} />
    </Stack>
  );
}
