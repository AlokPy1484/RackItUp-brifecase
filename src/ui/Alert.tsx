import type { ReactNode } from "react";
import s from "./Alert.module.css";
import { cx } from "./cx";

export interface AlertProps {
  tone?: "info" | "warning" | "danger" | "success";
  title?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  role?: "alert" | "status";
  className?: string;
}

export function Alert({ tone = "info", title, children, actions, role, className }: AlertProps) {
  return (
    <div className={cx(s.alert, s[tone], className)} role={role}>
      {title && <p className={s.title}>{title}</p>}
      {children && <div className={s.body}>{children}</div>}
      {actions && <div className={s.actions}>{actions}</div>}
    </div>
  );
}
