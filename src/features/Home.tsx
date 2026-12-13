"use client";
import { VisorMascot } from "@/brand/VisorMascot";
import { useBriefFlow } from "@/hooks/useBriefFlow";
import { AppShell } from "@/layouts/AppShell";
import { appConfig } from "@/config/app";
import { strings } from "@/content/strings";
import { AppearanceSwitcher } from "./appearance/AppearanceSwitcher";
import { PrForm } from "./pr-form/PrForm";
import { GenerationProgress } from "./generation/GenerationProgress";
import { ErrorState } from "./generation/ErrorState";
import { BriefScreen } from "./brief/BriefScreen";

const narrow = "mx-auto w-full max-w-(--layout-reading-max)";

/** Screen router for the single-page flow: form → progress → brief | error. */
export function Home() {
  const { state, generate, showSample, reset } = useBriefFlow();

  return (
    <AppShell
      brand={
        <span className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <VisorMascot className="size-7" />
          {strings.appName}
        </span>
      }
      tools={appConfig.showAppearanceSwitcher ? <AppearanceSwitcher /> : null}
    >
      {state.status === "idle" && (
        <div className={narrow}>
          <PrForm key={state.url} initialUrl={state.url} onSubmit={generate} onExample={showSample} />
        </div>
      )}
      {state.status === "loading" && (
        <div className={narrow}>
          <GenerationProgress url={state.url} steps={state.steps} onCancel={() => reset(true)} />
        </div>
      )}
      {state.status === "error" && (
        <div className={narrow}>
          <ErrorState
            url={state.url}
            error={state.error}
            onRetry={() => generate(state.url)}
            onExample={showSample}
            onDifferent={() => reset(true)}
          />
        </div>
      )}
      {state.status === "done" && <BriefScreen key={state.result.generatedAt} result={state.result} onNew={() => reset(false)} />}
    </AppShell>
  );
}
