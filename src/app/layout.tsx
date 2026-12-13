import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { themes, buildThemeStylesheet } from "@/theme";
import { appConfig } from "@/config/app";
import { AppearanceProvider } from "@/features/appearance/AppearanceProvider";
import { themeBootScript } from "@/features/appearance/bootScript";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toast";
import { strings } from "@/content/strings";

export const metadata: Metadata = {
  title: strings.appName,
  description: strings.tagline,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const themeCss = buildThemeStylesheet(themes, appConfig.defaultTheme);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme={appConfig.defaultTheme} className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <style id="theme-tokens" dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <AppearanceProvider>
          <TooltipProvider>
            {children}
            <Toaster />
          </TooltipProvider>
        </AppearanceProvider>
      </body>
    </html>
  );
}
