import type { ReactNode } from "react";

/**
 * Contract every brief layout implements. Features hand over *slots*; the
 * layout decides where they go (columns, drawer, sheet, tabs...). Add a new
 * layout by implementing this and registering it in `registry.ts`.
 */
export interface BriefLayoutProps {
  /** PR title, labels, actions. */
  header: ReactNode;
  /** The brief sections. */
  main: ReactNode;
  evidence: {
    open: boolean;
    onClose: () => void;
    /** Title for modal presentations. */
    title: ReactNode;
    content: ReactNode;
    /** Shown in persistent panels when nothing is selected. */
    placeholder: ReactNode;
  };
}

export interface LayoutDefinition {
  id: string;
  label: string;
  Component: (props: BriefLayoutProps) => ReactNode;
}
