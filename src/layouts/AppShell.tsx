import type { ReactNode } from "react";
import { Separator } from "@/components/ui/separator";

/** Page chrome: floating pill top bar, main region, footer. Swap this file to change overall page structure. */
export function AppShell({ brand, tools, footer, children }: { brand: ReactNode; tools?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      {/* Floating pill navbar. Total height stays 65px (10 + 48 + 7) so content below doesn't shift. */}
      <header className="sticky top-0 z-40 w-full px-4 pt-2.5 pb-[7px] sm:px-6">
        <nav
          aria-label="Main"
          className="mx-auto flex h-12 w-full max-w-4xl items-center justify-between gap-3 rounded-2xl border bg-background/85 pr-2 pl-4 shadow-[0_1px_2px_0_rgb(0_0_0/0.05),0_8px_24px_-12px_rgb(0_0_0/0.15)] backdrop-blur-md supports-backdrop-filter:bg-background/70"
        >
          {brand}
          {tools}
        </nav>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-(--layout-content-max) flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
      {footer && (
        <footer>
          <Separator />
          <div className="mx-auto w-full max-w-(--layout-content-max) px-4 py-6 text-sm text-muted-foreground sm:px-6">{footer}</div>
        </footer>
      )}
    </div>
  );
}
