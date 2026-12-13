"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { appConfig, type ColorMode } from "@/config/app";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { alwaysDarkThemes, themesWithDarkVariant } from "./bootScript";

interface Appearance {
  themeId: string;
  mode: ColorMode;
  /** True when the active theme has a dark variant, so the mode switch applies. */
  modeApplies: boolean;
  /** Whether the page is currently dark (the `.dark` class is on <html>). */
  isDark: boolean;
  setMode: (mode: ColorMode) => void;
}

const Ctx = createContext<Appearance | null>(null);
const MODES: ColorMode[] = ["light", "dark", "system"];

function read(): { mode?: string } {
  try {
    return JSON.parse(localStorage.getItem(appConfig.storageKey) ?? "{}");
  } catch {
    return {};
  }
}

/**
 * Holds light/dark mode. The theme is fixed to `appConfig.defaultTheme` (applied via `data-theme` on <html>)
 * and dark mode is the `.dark` class, so CSS vars switch instantly.
 */
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const themeId = appConfig.defaultTheme;
  const [mode, setModeState] = useState<ColorMode>(appConfig.defaultMode);
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)");

  useEffect(() => {
    const saved = read();
    if (saved.mode && MODES.includes(saved.mode as ColorMode)) setModeState(saved.mode as ColorMode);
  }, []);

  const modeApplies = themesWithDarkVariant.includes(themeId);
  const isDark = alwaysDarkThemes.includes(themeId) || (modeApplies && (mode === "dark" || (mode === "system" && systemDark)));

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = themeId;
    root.classList.toggle("dark", isDark);
  }, [themeId, isDark]);

  const persist = useCallback((patch: { mode?: string }) => {
    try {
      localStorage.setItem(appConfig.storageKey, JSON.stringify({ ...read(), ...patch }));
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value: Appearance = {
    themeId,
    mode,
    modeApplies,
    isDark,
    setMode: (m) => { setModeState(m); persist({ mode: m }); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppearance(): Appearance {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppearance must be used inside AppearanceProvider");
  return v;
}
