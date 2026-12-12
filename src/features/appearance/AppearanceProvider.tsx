"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { appConfig } from "@/config/app";
import { themes } from "@/theme";
import { layoutIds } from "@/layouts/registry";

interface Appearance {
  themeId: string;
  layoutId: string;
  setTheme: (id: string) => void;
  setLayout: (id: string) => void;
}

const Ctx = createContext<Appearance | null>(null);

function read(): { theme?: string; layout?: string } {
  try {
    return JSON.parse(localStorage.getItem(appConfig.storageKey) ?? "{}");
  } catch {
    return {};
  }
}

/** Holds the active theme + layout. Theme is applied via `data-theme` on <html>, so CSS vars switch instantly. */
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<string>(appConfig.defaultTheme);
  const [layoutId, setLayoutId] = useState<string>(appConfig.defaultLayout);

  useEffect(() => {
    const saved = read();
    if (saved.theme && themes.some((t) => t.id === saved.theme)) setThemeId(saved.theme);
    if (saved.layout && layoutIds.includes(saved.layout)) setLayoutId(saved.layout);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
  }, [themeId]);

  const persist = useCallback((patch: { theme?: string; layout?: string }) => {
    try {
      localStorage.setItem(appConfig.storageKey, JSON.stringify({ ...read(), ...patch }));
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value: Appearance = {
    themeId,
    layoutId,
    setTheme: (id) => { setThemeId(id); persist({ theme: id }); },
    setLayout: (id) => { setLayoutId(id); persist({ layout: id }); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppearance(): Appearance {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppearance must be used inside AppearanceProvider");
  return v;
}

/** Inline script for <head>: applies the saved theme before first paint (no flash). */
export const themeBootScript = `(function(){try{var a=JSON.parse(localStorage.getItem(${JSON.stringify(appConfig.storageKey)})||"{}");if(a.theme)document.documentElement.dataset.theme=a.theme;}catch(e){}})();`;
