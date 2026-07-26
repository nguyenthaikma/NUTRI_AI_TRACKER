/** Where a meal image came from — Main Flow steps 2a (camera) and 2b (photo library). */
export type MealImageSource = 'camera' | 'library';

/**
 * A compressed meal image waiting to be processed by AI (US-2.1).
 *
 * In-memory only: US-1.1 never writes to `expo-sqlite` / `expo-file-system`
 * long-term storage — a meal row exists only after AI processing succeeds
 * (BR-US1.1-3, `docs/database/schema.md` §meals).
 */
export interface CapturedMealImage {
  /** Local file URI of the compressed image (BR-US1.1-1). */
  uri: string;
  /** Which entry action produced the image. */
  source: MealImageSource;
}
