"use client";
import { useEffect, useRef, useState } from "react";
import { Alert, Badge, Button, ExternalLink, Heading, Stack, Text } from "@/ui";
import type { BriefResult, CoverageItem } from "@/domain/types";
import { briefToMarkdown } from "@/domain/brief/markdown";
import { strings } from "@/content/strings";

const t = strings.brief;
const STATUS_TONE = { processed: "success", partial: "warning", missing: "neutral", not_found: "neutral" } as const;
const STATUS_LABEL = { processed: "Read", partial: "Partly read", missing: "None", not_found: "Not found" } as const;

export function BriefHeader({ result, onNew }: { result: BriefResult; onNew: () => void }) {
  const { pr, coverage } = result;
  const [copy, setCopy] = useState<"idle" | "ok" | "fail">("idle");
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(briefToMarkdown(result));
      setCopy("ok");
    } catch {
      setCopy("fail");
    }
    setTimeout(() => setCopy("idle"), 3000);
  };

  return (
    <Stack gap={4}>
      <Stack direction="row" gap={2} wrap align="center">
        {result.isSample && <Badge tone="warning">{t.sampleBadge}</Badge>}
        <Badge tone="neutral">{pr.owner}/{pr.repo} #{pr.number}</Badge>
        <Badge tone={pr.state === "open" ? "success" : pr.state === "merged" ? "accent" : "neutral"}>{pr.state}</Badge>
      </Stack>
      <Heading level={1} size="xl" ref={headingRef} tabIndex={-1}>{pr.title}</Heading>
      <Stack direction="row" gap={3} wrap align="center">
        <Button variant="primary" onClick={doCopy}>{t.copy}</Button>
        <Button variant="secondary" onClick={onNew}>{t.newBrief}</Button>
        {pr.url && <Text as="span" size="sm"><ExternalLink href={pr.url}>{t.viewOnGitHub}</ExternalLink></Text>}
        <Text as="span" size="sm" tone={copy === "fail" ? "danger" : "success"} role="status" aria-live="polite">
          {copy === "ok" ? t.copied : copy === "fail" ? t.copyFailed : ""}
        </Text>
      </Stack>
      {result.isSample && <Text size="sm" tone="muted">{t.sampleNote}</Text>}
      {coverage.warnings.length > 0 && (
        <Alert tone="warning" title={t.coverageWarningsTitle}>
          <ul>{coverage.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        </Alert>
      )}
      <Coverage items={coverage.items} />
    </Stack>
  );
}

function Coverage({ items }: { items: CoverageItem[] }) {
  return (
    <details>
      <summary><Text as="span" size="sm" tone="muted">{t.coverageTitle}</Text></summary>
      <Stack as="ul" gap={2} style={{ listStyle: "none", padding: 0, marginTop: "var(--space-3)" }}>
        {items.map((c) => (
          <li key={c.label}>
            <Stack direction="row" gap={2} align="center" wrap>
              <Badge tone={STATUS_TONE[c.status]}>{STATUS_LABEL[c.status]}</Badge>
              <Text as="span" size="sm">{c.label}</Text>
              {c.detail && <Text as="span" size="sm" tone="muted">· {c.detail}</Text>}
            </Stack>
          </li>
        ))}
      </Stack>
    </details>
  );
}
