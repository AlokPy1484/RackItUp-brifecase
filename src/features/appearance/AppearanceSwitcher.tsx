"use client";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ColorMode } from "@/config/app";
import { strings } from "@/content/strings";
import { useAppearance } from "./AppearanceProvider";

const t = strings.appearance;
const MODE_ICON = { light: SunIcon, dark: MoonIcon, system: MonitorIcon } as const;

/** Header control: the light/dark mode menu. */
export function AppearanceSwitcher() {
  const { mode, modeApplies, isDark, setMode } = useAppearance();

  return (
    <div className="flex items-center gap-2">
      {modeApplies && (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={t.mode} />}>
            {isDark ? <MoonIcon /> : <SunIcon />}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuRadioGroup value={mode} onValueChange={(v) => setMode(v as ColorMode)}>
              {(Object.keys(t.modes) as ColorMode[]).map((m) => {
                const Icon = MODE_ICON[m];
                return (
                  <DropdownMenuRadioItem key={m} value={m}>
                    <Icon />
                    {t.modes[m]}
                  </DropdownMenuRadioItem>
                );
              })}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
