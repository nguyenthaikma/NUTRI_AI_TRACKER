/**
 * Client-side error contract — maps `docs/common/error-catalog.md` codes to typed errors.
 *
 * Catalog rule (error-catalog.md §6): the UI maps by `code`, never by hardcoding the user message.
 * Each code has an i18n key `errors.<CODE>` in both `vi.json` and `en.json`.
 * Codes are added here by the User Story that first needs them — this file currently holds the
 * codes used by US-1.2 (voice meal logging), US-1.3 (text meal logging) and US-6.1 (language
 * switching).
 */

export const ERROR_CODES = {
  /** SYS-001 — unknown/unhandled failure, generic fallback. */
  UNKNOWN: 'SYS-001',
  /** MEAL-004 — OS microphone permission denied. */
  MICROPHONE_PERMISSION_DENIED: 'MEAL-004',
  /** MEAL-005 — audio recording interrupted by a system/hardware failure. */
  AUDIO_RECORDING_FAILED: 'MEAL-005',
  /** VAL-001 — typed meal description is empty or whitespace only (US-1.3, BR-US1.3-1). */
  MEAL_TEXT_DESCRIPTION_EMPTY: 'VAL-001',
  /** SETTINGS-001 — writing the locale preference to local storage failed (US-6.1, AC-3). */
  LOCALE_SAVE_FAILED: 'SETTINGS-001',
} as const;

export type AppErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

/**
 * Explicit error type carrying a catalog code (per `.claude/rules/security.md`: throw an
 * AppError instead of relying on assertions for control flow).
 * `message` is internal only — never shown to the user.
 */
export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'AppError';
    this.code = code;
    // Keeps `instanceof AppError` reliable across the RN/Hermes transform pipeline.
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

/** Narrows an unknown thrown value to a catalog code, defaulting to the SYS-001 fallback. */
export function toAppErrorCode(error: unknown): AppErrorCode {
  return error instanceof AppError ? error.code : ERROR_CODES.UNKNOWN;
}

/** i18n key holding the user-facing message for a catalog code. */
export function errorMessageKey(code: AppErrorCode): string {
  return `errors.${code}`;
}
