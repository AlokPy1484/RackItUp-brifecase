import { appConfig } from "@/config/app";
import { themes } from "@/theme";

/** Themes whose light/dark follows the mode switch, and themes that are always dark. */
export const themesWithDarkVariant = themes.filter((t) => t.dark).map((t) => t.id);
export const alwaysDarkThemes = themes.filter((t) => !t.dark && t.tokens.colorScheme === "dark").map((t) => t.id);

/**
 * Inline script for <head>: applies the saved theme and the `.dark` class before first paint (no flash).
 * Kept in a plain module (not "use client") so the server layout gets the string itself.
 */
export const themeBootScript = `(function(){try{var d=document.documentElement,a=JSON.parse(localStorage.getItem(${JSON.stringify(
  appConfig.storageKey,
)})||"{}"),t=${JSON.stringify(appConfig.defaultTheme)},m=a.mode||${JSON.stringify(appConfig.defaultMode)},V=${JSON.stringify(
  themesWithDarkVariant,
)},A=${JSON.stringify(alwaysDarkThemes)};d.dataset.theme=t;var k=A.indexOf(t)>=0||(V.indexOf(t)>=0&&(m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches)));d.classList.toggle("dark",k);}catch(e){}})();`;
