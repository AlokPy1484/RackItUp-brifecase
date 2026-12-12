"use client";
import { useBriefFlow } from "@/hooks/useBriefFlow";
import { AppShell } from "@/layouts/AppShell";
import { Stack, Text } from "@/ui";
import { appConfig } from "@/config/app";
import { strings } from "@/content/strings";
import { AppearanceSwitcher } from "./appearance/AppearanceSwitcher";
import { PrForm } from "./pr-form/PrForm";
import { GenerationProgress } from "./generation/GenerationProgress";
import { ErrorState } from "./generation/ErrorState";
import { BriefScreen } from "./brief/BriefScreen";
import s from "./Home.module.css";

/** Screen router for the single-page flow: form → progress → brief | error. */
export function Home() {
  const { state, generate, showSample, reset } = useBriefFlow();

  return (
    <AppShell
      brand={<Text as="span" strong>{strings.appName}</Text>}
      tools={appConfig.showAppearanceSwitcher ? <AppearanceSwitcher /> : null}
      footer={<Text size="sm" tone="muted">{strings.footer}</Text>}
    >
      {state.status === "idle" && (
        <div className={s.narrow}>
          <PrForm key={state.url} initialUrl={state.url} onSubmit={generate} onExample={showSample} />
        </div>
      )}
      {state.status === "loading" && (
        <div className={s.narrow}>
          <GenerationProgress url={state.url} steps={state.steps} onCancel={() => reset(true)} />
        </div>
      )}
      {state.status === "error" && (
        <div className={s.narrow}>
          <Stack gap={6}>
            <ErrorState
              url={state.url}
              error={state.error}
              onRetry={() => generate(state.url)}
              onExample={showSample}
              onDifferent={() => reset(true)}
            />
          </Stack>
        </div>
      )}
      {state.status === "done" && <BriefScreen key={state.result.generatedAt} result={state.result} onNew={() => reset(false)} />}
    </AppShell>
  );
}
