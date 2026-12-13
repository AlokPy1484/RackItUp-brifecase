"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpIcon, LockIcon, PlayIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { strings } from "@/content/strings";
import { appConfig } from "@/config/app";
import { parsePrUrl } from "@/domain/github/parseUrl";
import { BriefError } from "@/domain/errors";
import { cn } from "@/lib/utils";
import { VisorMascot } from "@/brand/VisorMascot";
import { StartBackground } from "../home/StartBackground";

export interface PrFormProps {
  initialUrl?: string;
  onSubmit: (url: string) => void;
  onExample: () => void;
}

const t = strings.form;
const h = strings.home;
/** Animated background with frosted-glass surfaces, or the plain look (`appConfig.defaultBackground`). */
const glass = appConfig.defaultBackground === "animated";
/** Small frosted chip that keeps a line of text readable over the animated background. */
/** Get started sits back at 60% until the section is hovered or focused. Opacity goes on each child, not the section, so their backdrop blur keeps working. */
const dimmed = "opacity-60 group-hover/start:opacity-100 group-focus-within/start:opacity-100";
const chip = "rounded-full bg-background/65 px-2.5 py-1 backdrop-blur-md";

/** Start page: greeting, a large PR-link box, and three getting-started cards. */
export function PrForm({ initialUrl = "", onSubmit, onExample }: PrFormProps) {
  const [url, setUrl] = useState(initialUrl);
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    try {
      parsePrUrl(url); // same validator as the server, for instant feedback
      setError(undefined);
      onSubmit(url.trim());
    } catch (err) {
      setError(err instanceof BriefError ? err.message : "That link didn't work.");
      inputRef.current?.focus();
    }
  };

  return (
    // Fills the screen below the navbar (65px) and main padding. Rows 1fr / hero / 1fr keep the hero centered;
    // both blocks are nudged up 32px so the hero is centered on the whole screen, not just the area under the navbar.
    // Get started follows 30px below the hero.
    <div className="relative z-10 grid min-h-[calc(100svh-129px)] grid-rows-[1fr_auto_1fr] sm:min-h-[calc(100svh-145px)]">
      {glass && <StartBackground />}
      <div aria-hidden />
      <div className="flex -translate-y-8 flex-col items-center gap-4">
      <h1 className="mb-3 flex flex-col items-center gap-3.5 text-center sm:flex-row text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        <VisorMascot animated className="size-10" />
        {h.heading}
      </h1>

      <form
        onSubmit={submit}
        noValidate
        data-invalid={error ? true : undefined}
        className={cn(
          "flex w-full flex-col gap-5 rounded-2xl border py-4 pr-3.5 pl-[18px] shadow-[0_1px_2px_0_rgb(0_0_0/0.04),0_12px_32px_-20px_rgb(0_0_0/0.25)] transition-colors",
          glass ? "bg-card/55 backdrop-blur-xl backdrop-saturate-150" : "bg-card",
          "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
          "data-invalid:border-destructive data-invalid:ring-destructive/20",
        )}
      >
        <label htmlFor="pr-url" className="sr-only">{t.label}</label>
        <input
          ref={inputRef}
          id="pr-url"
          name="url"
          placeholder={t.placeholder}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "pr-url-hint pr-url-error" : "pr-url-hint"}
          className="w-full bg-transparent text-base text-card-foreground outline-none placeholder:text-muted-foreground"
        />
        <div className="flex items-center justify-between gap-3">
          <span id="pr-url-hint" className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <LockIcon className="size-3.5" aria-hidden />
            {t.hint}
          </span>
          <Button type="submit" size="icon" aria-label={t.submit} className="rounded-[9px]">
            <ArrowUpIcon />
          </Button>
        </div>
      </form>
      {error && (
        <p id="pr-url-error" role="alert" className="-mt-1 w-full px-1.5 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex w-full flex-wrap items-center justify-between gap-2 px-1.5">
        <Button type="button" variant="link" size="sm" onClick={onExample} className={cn("h-auto text-foreground", glass ? chip : "px-0")}>
          <SparklesIcon data-icon="inline-start" />
          {t.example}
        </Button>
        <span className={cn("text-xs text-muted-foreground", glass && chip)}>{h.readOnly}</span>
      </div>

      </div>

      <section aria-labelledby="get-started" className="group/start flex w-full -translate-y-8 flex-col gap-4 self-start pt-[30px]">
        <h2 id="get-started" className={cn("self-start px-1.5 text-sm font-medium text-muted-foreground transition-opacity duration-300 ease-in-out", dimmed, glass && chip)}>{h.getStarted}</h2>
        {/* Phones: one swipeable row so the cards still fit at the bottom of the screen. */}
        <div className="-mx-4 grid snap-x snap-mandatory scroll-px-4 auto-cols-[72%] grid-flow-col gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid-flow-row sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
          <StartCard glass={glass} title={h.cards.walkthrough.title} meta={h.cards.walkthrough.meta} onClick={onExample} thumb={<WalkthroughThumb />} />
          <StartCard glass={glass} title={h.cards.guide.title} meta={h.cards.guide.meta} href={appConfig.guideUrl} thumb={<StepsThumb />} />
          <StartCard glass={glass} title={h.cards.video.title} meta={h.cards.video.meta} href={appConfig.introVideoUrl} thumb={<VideoThumb />} />
        </div>
      </section>
    </div>
  );
}

/** A getting-started card. Without an `href` or `onClick` it renders as a muted "coming soon" card. */
function StartCard({ title, meta, thumb, href, onClick, glass }: { title: string; meta: string; thumb: ReactNode; href?: string | null; onClick?: () => void; glass?: boolean }) {
  const live = Boolean(href || onClick);
  const body = (
    <>
      <div aria-hidden className="h-[100px] overflow-hidden">{thumb}</div>
      <div className="flex items-center justify-between gap-2 border-t px-3 py-2.5">
        <span className="truncate text-sm font-medium text-card-foreground">{title}</span>
        <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground">{live ? meta : h.comingSoon}</span>
      </div>
    </>
  );
  const cls = cn(
    "flex snap-start flex-col overflow-hidden rounded-xl border text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    // Dimmed at rest; the hovered or focused card grows slightly (no growth with reduced motion).
    "transition-[opacity,scale,border-color] duration-300 ease-in-out hover:scale-[1.03] focus-visible:scale-[1.03] motion-reduce:hover:scale-100 motion-reduce:focus-visible:scale-100",
    dimmed,
    glass ? "bg-card/55 backdrop-blur-xl backdrop-saturate-150" : "bg-card",
  );
  if (href) return <a href={href} target="_blank" rel="noreferrer" className={cn(cls, "hover:border-ring")}>{body}</a>;
  if (onClick) return <button type="button" onClick={onClick} className={cn(cls, "cursor-pointer hover:border-ring")}>{body}</button>;
  return <div className={cls}>{body}</div>;
}

function WalkthroughThumb() {
  return (
    <div className="flex h-full items-end justify-center bg-info/10 pt-4">
      <div className="flex h-[84px] w-[72%] flex-col gap-1.5 rounded-t-lg border border-b-0 bg-card px-3 py-2.5">
        <div className="flex gap-1">
          <span className="h-2 w-6 rounded-sm bg-muted" />
          <span className="h-2 w-11 rounded-sm bg-muted" />
        </div>
        <span className="h-2 w-4/5 rounded-sm bg-foreground/80" />
        <span className="h-2 w-1/2 rounded-sm bg-foreground/80" />
        <span className="h-1.5 w-11/12 rounded-sm bg-muted" />
      </div>
    </div>
  );
}

function StepsThumb() {
  return (
    <div className="flex h-full items-center justify-center gap-2 bg-success/10">
      {[1, 2, 3].map((n) => (
        <div key={n} className="flex items-center gap-2">
          {n > 1 && <span className="mb-3.5 h-px w-7 bg-border" />}
          <div className="flex flex-col items-center gap-1.5">
            <span className="flex size-[26px] items-center justify-center rounded-full border bg-card text-xs font-semibold text-card-foreground">{n}</span>
            <span className="h-1.5 w-8 rounded-sm bg-border" />
          </div>
        </div>
      ))}
    </div>
  );
}

function VideoThumb() {
  return (
    <div className="relative flex h-full items-center justify-center bg-warning/10">
      <span className="flex size-10 items-center justify-center rounded-full border bg-card text-card-foreground shadow-md">
        <PlayIcon className="size-4" />
      </span>
      <span className="absolute inset-x-3 bottom-2.5 h-[3px] rounded-full bg-border" />
    </div>
  );
}
