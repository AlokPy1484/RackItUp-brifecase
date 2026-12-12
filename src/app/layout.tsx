import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { themes, buildThemeStylesheet } from "@/theme";
import { appConfig } from "@/config/app";
import { AppearanceProvider, themeBootScript } from "@/features/appearance/AppearanceProvider";
import { strings } from "@/content/strings";

export const metadata: Metadata = {
  title: strings.appName,
  description: strings.tagline,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const themeCss = buildThemeStylesheet(themes, appConfig.defaultTheme);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme={appConfig.defaultTheme} suppressHydrationWarning>
      <head>
        <style id="theme-tokens" dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <AppearanceProvider>{children}</AppearanceProvider>
      </body>
    </html>
  );
}
