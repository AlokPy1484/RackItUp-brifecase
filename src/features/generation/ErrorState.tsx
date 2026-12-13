"use client";
import { useEffect, useRef } from "react";
import { CircleAlertIcon, LinkIcon, RotateCwIcon, SparklesIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { AppError } from "@/domain/types";
import { strings } from "@/content/strings";

/** Recovery per PRD: keep the URL, offer Retry, Try an example, or Use a different link. */
export function ErrorState({ url, error, onRetry, onExample, onDifferent }: {
  url: string; error: AppError; onRetry: () => void; onExample: () => void; onDifferent: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1} className="flex flex-col gap-4">
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>{strings.error.title}</AlertTitle>
        <AlertDescription className="flex flex-col gap-1 [&_p:not(:last-child)]:mb-0">
          <p>{error.message}</p>
          {error.resetAt && (
            <p>
              {strings.error.resetsAt} {new Date(error.resetAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.
            </p>
          )}
          {url && <p className="font-mono text-xs break-all text-muted-foreground">{url}</p>}
        </AlertDescription>
      </Alert>
      <div className="flex flex-wrap gap-2">
        {error.retryable && url && (
          <Button onClick={onRetry}>
            <RotateCwIcon data-icon="inline-start" />
            {strings.error.retry}
          </Button>
        )}
        <Button variant="outline" onClick={onExample}>
          <SparklesIcon data-icon="inline-start" />
          {strings.error.example}
        </Button>
        <Button variant="outline" onClick={onDifferent}>
          <LinkIcon data-icon="inline-start" />
          {strings.error.different}
        </Button>
      </div>
    </div>
  );
}
