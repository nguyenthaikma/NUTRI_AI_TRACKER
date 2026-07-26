/**
 * Client-side error contract — maps `docs/common/error-catalog.md` codes to typed errors.
 *
 * Catalog rules (error-catalog.md §6, v1.1): the UI maps by `code`, never by hardcoding the user
 * message; and each code has exactly one i18n key, derived as `errors.<CODE>`, in both `vi.json`
 * and `en.json`. The key-format rule was only written into §6 by CR-001 — before that this comment
 * cited it as a catalog rule while the catalog was silent on key format.
 * This is the single error contract for the whole app (CR-001 D1, BR-US1.1-4 / BR-US1.2-3): the
 * meals feature no longer keeps a local copy. Codes are added here by the User Story that first
 * needs them — currently US-1.1 (photo meal logging), US-1.2 (voice meal logging), US-1.3 (text
 * meal logging), US-6.1 (language switching) and US-6.2 (manual DailyGoal).
 */

export const ERROR_CODES = {
  /** SYS-001 — unknown/unhandled failure, generic fallback. */
  UNKNOWN: 'SYS-001',
  /** MEAL-001 — OS camera permission denied. */
  CAMERA_PERMISSION_DENIED: 'MEAL-001',
  /** MEAL-002 — OS photo library permission denied. */
  PHOTO_LIBRARY_PERMISSION_DENIED: 'MEAL-002',
  /** MEAL-003 — compressing the captured image failed (US-1.1, BR-US1.1-1). */
  IMAGE_COMPRESSION_FAILED: 'MEAL-003',
  /** MEAL-004 — OS microphone permission denied. */
  MICROPHONE_PERMISSION_DENIED: 'MEAL-004',
  /** MEAL-005 — audio recording interrupted by a system/hardware failure. */
  AUDIO_RECORDING_FAILED: 'MEAL-005',
  /** VAL-001 — typed meal description is empty or whitespace only (US-1.3, BR-US1.3-1). */
  MEAL_TEXT_DESCRIPTION_EMPTY: 'VAL-001',
  /** SETTINGS-001 — writing the locale preference to local storage failed (US-6.1, AC-3). */
  LOCALE_SAVE_FAILED: 'SETTINGS-001',
  /** VAL-002 — a DailyGoal macro value is not a number or is negative (US-6.2, BR-US6.2-2). */
  DAILY_GOAL_INVALID_VALUE: 'VAL-002',
  /** SETTINGS-002 — writing the DailyGoal to `daily_goals` failed (US-6.2, AC-4). */
  DAILY_GOAL_SAVE_FAILED: 'SETTINGS-002',
} as const;

export type AppErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

/**
 * Recovery affordance a code requires alongside its message (error-catalog.md §4.1).
 * Declarative attribute of the code, not knowledge a screen re-derives (CR-001 D3).
 */
export const RECOVERY_ACTIONS = {
  /** Only recoverable by granting the permission in the OS Settings app. */
  OPEN_OS_SETTINGS: 'OPEN_OS_SETTINGS',
  /** No dedicated recovery action — show the message only. */
  NONE: 'NONE',
} as const;

export type RecoveryAction = (typeof RECOVERY_ACTIONS)[keyof typeof RECOVERY_ACTIONS];

/**
 * Total map over `AppErrorCode` — mirrors the `Code` → `RecoveryAction` table of
 * error-catalog.md §4.1. `Record<AppErrorCode, RecoveryAction>` is deliberate: adding a code to
 * `ERROR_CODES` without a value here fails the build, so the table can never fall out of sync.
 */
const RECOVERY_ACTION_BY_CODE: Record<AppErrorCode, RecoveryAction> = {
  [ERROR_CODES.UNKNOWN]: RECOVERY_ACTIONS.NONE,
  [ERROR_CODES.CAMERA_PERMISSION_DENIED]: RECOVERY_ACTIONS.OPEN_OS_SETTINGS,
  [ERROR_CODES.PHOTO_LIBRARY_PERMISSION_DENIED]: RECOVERY_ACTIONS.OPEN_OS_SETTINGS,
  [ERROR_CODES.IMAGE_COMPRESSION_FAILED]: RECOVERY_ACTIONS.NONE,
  [ERROR_CODES.MICROPHONE_PERMISSION_DENIED]: RECOVERY_ACTIONS.OPEN_OS_SETTINGS,
  [ERROR_CODES.AUDIO_RECORDING_FAILED]: RECOVERY_ACTIONS.NONE,
  [ERROR_CODES.MEAL_TEXT_DESCRIPTION_EMPTY]: RECOVERY_ACTIONS.NONE,
  [ERROR_CODES.LOCALE_SAVE_FAILED]: RECOVERY_ACTIONS.NONE,
  [ERROR_CODES.DAILY_GOAL_INVALID_VALUE]: RECOVERY_ACTIONS.NONE,
  [ERROR_CODES.DAILY_GOAL_SAVE_FAILED]: RECOVERY_ACTIONS.NONE,
};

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

/**
 * Recovery affordance the UI must offer for a code (BR-US1.1-5, BR-US1.2-4).
 * The "Open Settings" action is shown iff this returns `OPEN_OS_SETTINGS`.
 */
export function recoveryActionFor(code: AppErrorCode): RecoveryAction {
  return RECOVERY_ACTION_BY_CODE[code];
}
