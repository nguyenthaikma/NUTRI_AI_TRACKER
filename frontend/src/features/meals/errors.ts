/**
 * Error codes for the meal capture flow — mirror of `docs/common/error-catalog.md` §4.
 * Components map a code to its i18n key instead of hardcoding user messages.
 */
export const MEAL_ERROR_CODES = {
  CAMERA_PERMISSION_DENIED: 'MEAL-001',
  PHOTO_LIBRARY_PERMISSION_DENIED: 'MEAL-002',
  IMAGE_COMPRESSION_FAILED: 'MEAL-003',
  UNKNOWN_ERROR: 'SYS-001',
} as const;

export type MealErrorCode = (typeof MEAL_ERROR_CODES)[keyof typeof MEAL_ERROR_CODES];

export class MealCaptureError extends Error {
  readonly code: MealErrorCode;

  constructor(code: MealErrorCode, cause?: unknown) {
    super(code, { cause });
    this.name = 'MealCaptureError';
    this.code = code;
  }
}

/** Anything not explicitly classified falls back to SYS-001 (error catalog §4). */
export function toMealCaptureError(error: unknown): MealCaptureError {
  return error instanceof MealCaptureError
    ? error
    : new MealCaptureError(MEAL_ERROR_CODES.UNKNOWN_ERROR, error);
}

const ERROR_MESSAGE_KEYS: Record<MealErrorCode, string> = {
  [MEAL_ERROR_CODES.CAMERA_PERMISSION_DENIED]: 'meal.errors.cameraPermissionDenied',
  [MEAL_ERROR_CODES.PHOTO_LIBRARY_PERMISSION_DENIED]: 'meal.errors.photoLibraryPermissionDenied',
  [MEAL_ERROR_CODES.IMAGE_COMPRESSION_FAILED]: 'meal.errors.imageCompressionFailed',
  [MEAL_ERROR_CODES.UNKNOWN_ERROR]: 'meal.errors.unknown',
};

export function getMealErrorMessageKey(code: MealErrorCode): string {
  return ERROR_MESSAGE_KEYS[code];
}

/**
 * Permission errors get an extra "open OS Settings" affordance
 * (error catalog UIBehavior for MEAL-001 / MEAL-002).
 */
export function isPermissionError(code: MealErrorCode): boolean {
  return (
    code === MEAL_ERROR_CODES.CAMERA_PERMISSION_DENIED ||
    code === MEAL_ERROR_CODES.PHOTO_LIBRARY_PERMISSION_DENIED
  );
}
