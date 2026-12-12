import s from "./Steps.module.css";
import { cx } from "./cx";

export interface Step {
  id: string;
  label: string;
  status: "pending" | "active" | "done" | "partial";
  detail?: string;
}

const MARK = { pending: "", active: "", done: "✓", partial: "!" } as const;
const SR = { pending: "Not started", active: "In progress", done: "Done", partial: "Done with gaps" } as const;

/** Labeled progress stages (no fake percentages). */
export function Steps({ steps, label }: { steps: Step[]; label: string }) {
  return (
    <ol className={s.list} aria-label={label}>
      {steps.map((st) => (
        <li key={st.id} className={cx(s.item, st.status !== "pending" && s[st.status])} aria-current={st.status === "active" ? "step" : undefined}>
          <span className={s.marker} aria-hidden>{MARK[st.status]}</span>
          <span>
            {st.label}
            {st.detail && <span className={s.detail}> · {st.detail}</span>}
            <span className="visually-hidden"> ({SR[st.status]})</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
