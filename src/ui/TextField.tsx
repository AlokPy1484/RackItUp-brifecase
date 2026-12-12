import { forwardRef, useId, type InputHTMLAttributes } from "react";
import s from "./TextField.module.css";
import { cx } from "./cx";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hideLabel, hint, error, className, id, ...rest },
  ref,
) {
  const auto = useId();
  const inputId = id ?? auto;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errId = error ? `${inputId}-err` : undefined;
  return (
    <div className={cx(s.field, className)}>
      <label htmlFor={inputId} className={hideLabel ? "visually-hidden" : s.label}>
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        className={cx(s.input, error && s.invalid)}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errId].filter(Boolean).join(" ") || undefined}
        {...rest}
      />
      {hint && !error && <span id={hintId} className={s.hint}>{hint}</span>}
      {error && <span id={errId} className={s.error} role="alert">{error}</span>}
    </div>
  );
});
