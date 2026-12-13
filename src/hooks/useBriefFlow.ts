"use client";
import { useCallback, useRef, useState } from "react";
import { STAGES, type AppError, type BriefResult, type StageId, type StreamEvent } from "@/domain/types";
import { getSampleBrief } from "@/domain/sample/civicPortal";

/** One stage of brief generation, as shown on the progress screen. */
export interface Step {
  id: string;
  label: string;
  status: "pending" | "active" | "done" | "partial";
  detail?: string;
}

export type FlowState =
  | { status: "idle"; url: string }
  | { status: "loading"; url: string; steps: Step[] }
  | { status: "done"; url: string; result: BriefResult }
  | { status: "error"; url: string; error: AppError };

const initialSteps = (): Step[] => STAGES.map((s) => ({ id: s.id, label: s.label, status: "pending" }));

/** Client-side flow: idle → loading (real stages) → done | error. The sample never hits the network. */
export function useBriefFlow() {
  const [state, setState] = useState<FlowState>({ status: "idle", url: "" });
  const abortRef = useRef<AbortController | null>(null);

  const generate = useCallback(async (url: string) => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    let steps = initialSteps();
    setState({ status: "loading", url, steps });

    const apply = (e: StreamEvent) => {
      if (e.type === "stage") {
        steps = steps.map((s) => (s.id === (e.stage as StageId) ? { ...s, status: e.status, detail: e.detail } : s));
        setState({ status: "loading", url, steps });
      } else if (e.type === "result") {
        setState({ status: "done", url, result: e.result });
      } else {
        setState({ status: "error", url, error: e.error });
      }
    };

    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: ac.signal,
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let ended = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const ev = JSON.parse(line) as StreamEvent;
          if (ev.type !== "stage") ended = true;
          apply(ev);
        }
      }
      if (!ended) throw new Error("stream ended early");
    } catch (err) {
      if (ac.signal.aborted) return;
      setState({
        status: "error",
        url,
        error: { code: "network", message: "The connection dropped before the brief was ready. Try again.", retryable: true },
      });
      console.error(err);
    }
  }, []);

  const showSample = useCallback(() => {
    abortRef.current?.abort();
    setState((prev) => ({ status: "done", url: prev.url, result: getSampleBrief() }));
  }, []);

  /** Back to the form. Keeps the URL when asked (e.g. "Use a different link" after an error). */
  const reset = useCallback((keepUrl = false) => {
    abortRef.current?.abort();
    setState((prev) => ({ status: "idle", url: keepUrl ? prev.url : "" }));
  }, []);

  return { state, generate, showSample, reset };
}
