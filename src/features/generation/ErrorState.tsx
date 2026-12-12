"use client";
import { useEffect, useRef } from "react";
import { Alert, Button, Stack, Text } from "@/ui";
import type { AppError } from "@/domain/types";
import { strings } from "@/content/strings";

/** Recovery per PRD: keep the URL, offer Retry, Try an example, or Use a different link. */
export function ErrorState({ url, error, onRetry, onExample, onDifferent }: {
  url: string; error: AppError; onRetry: () => void; onExample: () => void; onDifferent: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1}>
      <Alert
        tone="danger"
        role="alert"
        title={strings.error.title}
        actions={
          <>
            {error.retryable && url && <Button variant="primary" onClick={onRetry}>{strings.error.retry}</Button>}
            <Button variant="secondary" onClick={onExample}>{strings.error.example}</Button>
            <Button variant="secondary" onClick={onDifferent}>{strings.error.different}</Button>
          </>
        }
      >
        <Stack gap={2}>
          <Text size="sm">{error.message}</Text>
          {error.resetAt && (
            <Text size="sm">
              {strings.error.resetsAt} {new Date(error.resetAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.
            </Text>
          )}
          {url && <Text size="sm" tone="muted" variant="mono">{url}</Text>}
        </Stack>
      </Alert>
    </div>
  );
}
