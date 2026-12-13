"use client";
import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type Tone = "neutral" | "success" | "warning" | "info" | "danger";

const DOT: Record<Tone, string> = {
  neutral: "bg-muted-foreground",
  success: "bg-success",
  warning: "bg-warning",
  info: "bg-info",
  danger: "bg-destructive",
};

/** Small status dot, used inside outline badges (shadcn style) instead of colored badge fills. */
export function Dot({ tone }: { tone: Tone }) {
  return <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", DOT[tone])} />;
}

export function Section({ n, title, id, children }: { n: number; title: string; id: string; children: ReactNode }) {
  return (
    <Card role="region" aria-labelledby={id}>
      <CardHeader className="border-b">
        <CardTitle>
          <h2 id={id} className="flex items-baseline gap-3 text-base font-semibold">
            <span className="font-mono text-xs font-normal text-muted-foreground tabular-nums" aria-hidden>
              {String(n).padStart(2, "0")}
            </span>
            {title}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 text-sm/6">{children}</CardContent>
    </Card>
  );
}

export function Sub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      {children}
    </div>
  );
}

export function List({ ordered, children }: { ordered?: boolean; children: ReactNode }) {
  return ordered ? (
    <ol className="flex list-decimal flex-col gap-3 pl-5 marker:font-medium marker:text-muted-foreground">{children}</ol>
  ) : (
    <ul className="flex flex-col gap-3">{children}</ul>
  );
}

export function Item({ children, trailing }: { children: ReactNode; trailing?: ReactNode }) {
  return (
    <li className="[overflow-wrap:anywhere]">
      <span className="mr-2">{children}</span>
      {trailing}
    </li>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}
