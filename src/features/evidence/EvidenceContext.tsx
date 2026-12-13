"use client";
import type React from "react";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { Citation, Source } from "@/domain/types";

export interface Selection {
  sourceId: string;
  quote?: string;
  /** Other citations on the same claim, for quick switching. */
  siblings: Citation[];
}

interface EvidenceCtx {
  sources: Map<string, Source>;
  selection: Selection | null;
  select: (sel: Selection, trigger?: HTMLElement | null) => void;
  /** Switch source inside the panel without changing the return-focus target. */
  switchTo: (c: Citation) => void;
  close: () => void;
  /** The chip that opened the current selection. */
  triggerRef: React.RefObject<HTMLElement | null>;
}

const Ctx = createContext<EvidenceCtx | null>(null);

/** Selected-evidence state. Remembers the chip that opened it so focus returns there on close. */
export function EvidenceProvider({ sources, children }: { sources: Source[]; children: ReactNode }) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const map = useMemo(() => new Map(sources.map((s) => [s.id, s])), [sources]);

  const select = useCallback((sel: Selection, trigger?: HTMLElement | null) => {
    if (trigger) triggerRef.current = trigger;
    setSelection(sel);
  }, []);
  const switchTo = useCallback((c: Citation) => {
    setSelection((prev) => ({ sourceId: c.sourceId, quote: c.quote, siblings: prev?.siblings ?? [c] }));
  }, []);
  const close = useCallback(() => {
    setSelection(null);
    const t = triggerRef.current;
    // Wait for sheets to unmount before restoring focus.
    requestAnimationFrame(() => t?.isConnected && t.focus());
  }, []);

  return <Ctx.Provider value={{ sources: map, selection, select, switchTo, close, triggerRef }}>{children}</Ctx.Provider>;
}

export function useEvidence(): EvidenceCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useEvidence must be used inside EvidenceProvider");
  return v;
}
