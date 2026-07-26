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

export const RECORDING_STATUS = {
  /** Screen is ready, nothing recorded yet (US-1.2 Main Flow step 2). */
  idle: 'idle',
  /** Microphone is capturing (US-1.2 Main Flow step 3). */
  recording: 'recording',
  /** Recording finished, handed over as input for AI processing (US-1.2 Main Flow steps 5-6). */
  completed: 'completed',
} as const;

export type RecordingStatus = (typeof RECORDING_STATUS)[keyof typeof RECORDING_STATUS];

/**
 * A finished voice recording waiting to be processed by US-2.1.
 * `uri` points at a temporary file in the app cache — nothing is written to SQLite here
 * (BR-US1.2-2: the meal only exists once AI processing succeeds).
 */
export interface VoiceRecordingDraft {
  uri: string;
  durationMillis: number;
  recordedAt: string;
}

/**
 * A typed meal description waiting to be processed by US-2.1 (US-1.3 Main Flow steps 4-5).
 *
 * In-memory only — US-1.3 never writes to `expo-sqlite`; the meal only exists once AI processing
 * succeeds (BR-US1.3-2). `description` is already trimmed and non-empty (BR-US1.3-1).
 */
export interface TextMealDraft {
  description: string;
  enteredAt: string;
}
