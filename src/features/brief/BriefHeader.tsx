"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CopyIcon,
  GitPullRequestIcon,
  LinkIcon,
  PlusIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { toast } from "@/components/ui/toast";
import type { BriefResult, CoverageItem } from "@/domain/types";
import { briefToMarkdown } from "@/domain/brief/markdown";
import { strings } from "@/content/strings";
import { Dot, type Tone } from "./parts";

const t = strings.brief;
const STATUS_TONE: Record<CoverageItem["status"], Tone> = { processed: "success", partial: "warning", missing: "neutral", not_found: "neutral" };
const STATUS_LABEL = { processed: "Read", partial: "Partly read", missing: "None", not_found: "Not found" } as const;
const PR_STATE_TONE: Record<string, Tone> = { open: "success", merged: "info", closed: "neutral" };

async function copyText(text: string, ok: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    toast.add({ title: ok, type: "success" });
    return true;
  } catch {
    toast.add({ title: t.copyFailed, type: "error" });
    return false;
  }
}

export function BriefHeader({ result, onNew }: { result: BriefResult; onNew: () => void }) {
  const { pr, coverage } = result;
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const copyMarkdown = async () => {
    if (await copyText(briefToMarkdown(result), t.copied)) setCopied(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {result.isSample && <Badge variant="secondary">{t.sampleBadge}</Badge>}
        <Badge variant="outline" className="font-mono">
          <GitPullRequestIcon data-icon="inline-start" />
          {pr.owner}/{pr.repo} #{pr.number}
        </Badge>
        <Badge variant="outline" className="capitalize">
          <Dot tone={PR_STATE_TONE[pr.state] ?? "neutral"} />
          {pr.state}
        </Badge>
      </div>
      <div className="flex flex-col gap-2">
        <h1 ref={headingRef} tabIndex={-1} className="cn-font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {pr.title}
        </h1>
        {result.isSample && <p className="text-sm text-muted-foreground">{t.sampleNote}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ButtonGroup>
          <Button variant="secondary" size="sm" onClick={copyMarkdown}>
            {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
            {t.copy}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="secondary" size="icon-sm" aria-label={t.copyMenu} />}>
              <ChevronDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={copyMarkdown}>
                <CopyIcon />
                {t.copy}
              </DropdownMenuItem>
              {pr.url && (
                <>
                  <DropdownMenuItem onClick={() => copyText(pr.url!, t.linkCopied)}>
                    <LinkIcon />
                    {t.copyLink}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<a href={pr.url} target="_blank" rel="noreferrer" />}>
                    <ArrowUpRightIcon />
                    {t.viewOnGitHub}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
        <Button variant="outline" size="sm" onClick={onNew}>
          <PlusIcon data-icon="inline-start" />
          {t.newBrief}
        </Button>
        {pr.url && (
          <Button variant="ghost" size="sm" nativeButton={false} render={<a href={pr.url} target="_blank" rel="noreferrer" />}>
            {t.viewOnGitHub}
            <ArrowUpRightIcon data-icon="inline-end" />
          </Button>
        )}
      </div>
      {coverage.warnings.length > 0 && (
        <Alert>
          <TriangleAlertIcon className="text-warning" />
          <AlertTitle>{t.coverageWarningsTitle}</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">{coverage.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
          </AlertDescription>
        </Alert>
      )}
      <Coverage items={coverage.items} />
    </div>
  );
}

function Coverage({ items }: { items: CoverageItem[] }) {
  return (
    <Collapsible>
      <CollapsibleTrigger
        render={<Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground [&[data-panel-open]>svg]:rotate-90" />}
      >
        <ChevronRightIcon data-icon="inline-start" className="transition-transform" />
        {t.coverageTitle}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ItemGroup className="mt-2 gap-0 rounded-lg border has-data-[size=sm]:gap-0">
          {items.map((c) => (
            <Item key={c.label} size="sm" role="listitem" className="rounded-none border-0 border-border not-last:border-b">
              <ItemContent>
                <ItemTitle>{c.label}</ItemTitle>
                {c.detail && <ItemDescription>{c.detail}</ItemDescription>}
              </ItemContent>
              <ItemActions>
                <Badge variant="outline">
                  <Dot tone={STATUS_TONE[c.status]} />
                  {STATUS_LABEL[c.status]}
                </Badge>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CollapsibleContent>
    </Collapsible>
  );
}
