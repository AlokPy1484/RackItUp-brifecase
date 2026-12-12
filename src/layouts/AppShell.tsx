import type { ReactNode } from "react";
import s from "./AppShell.module.css";

/** Page chrome: top bar, main region, footer. Swap this file to change overall page structure. */
export function AppShell({ brand, tools, footer, children }: { brand: ReactNode; tools?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <div className={s.shell}>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className={s.bar}>
        <div className={s.barInner}>
          {brand}
          {tools}
        </div>
      </header>
      <main id="main" className={s.main} tabIndex={-1}>
        {children}
      </main>
      {footer && (
        <footer className={s.foot}>
          <div className={s.footInner}>{footer}</div>
        </footer>
      )}
    </div>
  );
}
