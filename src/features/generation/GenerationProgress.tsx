"use client";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, CircleIcon, LoaderCircleIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Step } from "@/hooks/useBriefFlow";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { strings } from "@/content/strings";

const t = strings.progress;
type StageKey = keyof typeof t.stages;

const LINE_STATUS = { pending: "pending", active: "running", done: undefined, partial: undefined } as const;

function StepIcon({ status }: { status: Step["status"] }) {
  if (status === "done") return <CheckIcon className="text-success" />;
  if (status === "partial") return <TriangleAlertIcon className="text-warning" />;
  if (status === "active") return <LoaderCircleIcon className="animate-spin text-foreground motion-reduce:animate-none" />;
  return <CircleIcon />;
}

function formatMs(ms: number) {
  return ms < 1000 ? `${Math.max(0, Math.round(ms / 100) * 100)}ms` : `${(ms / 1000).toFixed(1)}s`;
}

/** Records when each stage started and finished, from the status updates the server streams. */
function useStageTimes(steps: Step[]) {
  const times = useRef(new Map<string, { start: number; end?: number }>());
  const [now, setNow] = useState(() => Date.now());
  const running = steps.some((s) => s.status === "active");

  for (const s of steps) {
    const rec = times.current.get(s.id);
    if (s.status === "active" && !rec) times.current.set(s.id, { start: Date.now() });
    if ((s.status === "done" || s.status === "partial") && rec && !rec.end) rec.end = Date.now();
  }

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [running]);

  return (id: string) => {
    const rec = times.current.get(id);
    if (!rec) return undefined;
    return formatMs((rec.end ?? now) - rec.start);
  };
}

export function GenerationProgress({ url, steps, onCancel }: { url: string; steps: Step[]; onCancel: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const active = steps.find((s) => s.status === "active");
  const elapsed = useStageTimes(steps);
  // Rows the reader opened or closed by hand; otherwise only the running step is open.
  const [manual, setManual] = useState<Record<string, boolean>>({});

  const doneCount = steps.filter((s) => s.status === "done" || s.status === "partial").length;
  const position = active ? steps.indexOf(active) + 1 : doneCount;

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>
          <h1 ref={headingRef} tabIndex={-1} className="text-base font-medium">{t.title}</h1>
        </CardTitle>
        <CardDescription className="truncate font-mono text-xs">{url}</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace role="list" aria-label={t.stagesLabel}>
          {steps.map((st) => {
            const copy = t.stages[st.id as StageKey];
            const time = elapsed(st.id);
            const open = manual[st.id] ?? st.status === "active";
            return (
              <TraceCollapsible
                key={st.id}
                role="listitem"
                open={open}
                onOpenChange={(next) => setManual((m) => ({ ...m, [st.id]: next }))}
              >
                <TraceCollapsibleTrigger
                  aria-current={st.status === "active" ? "step" : undefined}
                >
                  <TraceLine status={LINE_STATUS[st.status]}>
                    <TraceIcon><StepIcon status={st.status} /></TraceIcon>
                    <TraceTitle className={st.status === "pending" ? undefined : "text-foreground"}>{st.label}</TraceTitle>
                    {(st.detail || time) && (
                      <TraceDescription>{[st.detail, time].filter(Boolean).join(" · ")}</TraceDescription>
                    )}
                    <span className="sr-only"> ({t.status[st.status]})</span>
                  </TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent className="text-sm">
                  <p>{copy?.doing}</p>
                  {st.status === "pending" && <p className="mt-1 opacity-80">{t.waiting}</p>}
                  {st.status === "partial" && copy && <p className="mt-1 text-warning">{copy.partial}</p>}
                  {st.detail && st.status !== "pending" && (
                    <p className="mt-1">
                      <span className="font-medium text-foreground">{t.resultLabel}:</span> {st.detail}
                    </p>
                  )}
                </TraceCollapsibleContent>
              </TraceCollapsible>
            );
          })}
        </Trace>
        <div aria-live="polite" className="sr-only">{active?.label}</div>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <span className="text-sm text-muted-foreground tabular-nums">
          {active ? t.stepOf(position, steps.length) : t.allDone}
        </span>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <XIcon data-icon="inline-start" />
          {t.cancel}
        </Button>
      </CardFooter>
    </Card>
  );
}
