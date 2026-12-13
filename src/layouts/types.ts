import type { ReactNode, RefObject } from "react";

/**
 * Contract every brief layout implements. Features hand over *slots*; the
 * layout decides where they go (drawer, sheet, tabs...). FocusLayout is the
 * only layout today.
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
    /** The element that opened the evidence (a source chip). Modal presentations return focus here on close. */
    returnFocus?: RefObject<HTMLElement | null>;
  };
}
