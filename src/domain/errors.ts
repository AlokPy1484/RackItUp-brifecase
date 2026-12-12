import type { AppError, ErrorCode } from "./types";

export class BriefError extends Error {
  /** For rate limits: when the limit resets (ISO time). */
  resetAt?: string;
  constructor(
    public code: ErrorCode,
    message: string,
    public retryable = false,
  ) {
    super(message);
  }
  toJSON(): AppError {
    return { code: this.code, message: this.message, retryable: this.retryable, ...(this.resetAt ? { resetAt: this.resetAt } : {}) };
  }
}

export function toAppError(err: unknown): AppError {
  if (err instanceof BriefError) return err.toJSON();
  return { code: "generation_failed", message: "Something went wrong while building the brief.", retryable: true };
}
