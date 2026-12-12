"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Heading, Stack, Surface, Text, TextField } from "@/ui";
import { strings } from "@/content/strings";
import { parsePrUrl } from "@/domain/github/parseUrl";
import { BriefError } from "@/domain/errors";

export interface PrFormProps {
  initialUrl?: string;
  onSubmit: (url: string) => void;
  onExample: () => void;
}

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
    <Stack gap={8} align="stretch">
      <Stack gap={3}>
        <Heading level={1} size="2xl">{strings.appName}</Heading>
        <Text size="lg" tone="muted">{strings.tagline}</Text>
      </Stack>
      <Surface tone="raised" padding="lg">
        <form onSubmit={submit} noValidate>
          <Stack gap={5}>
            <TextField
              ref={inputRef}
              label={strings.form.label}
              placeholder={strings.form.placeholder}
              hint={strings.form.hint}
              error={error}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              name="url"
            />
            <Stack direction="row" gap={3} wrap align="center">
              <Button type="submit" variant="primary">{strings.form.submit}</Button>
              <Button variant="secondary" onClick={onExample}>{strings.form.example}</Button>
              <Text size="sm" tone="muted" as="span">{strings.form.exampleNote}</Text>
            </Stack>
          </Stack>
        </form>
      </Surface>
    </Stack>
  );
}
