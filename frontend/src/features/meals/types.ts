/** Voice capture domain types (US-1.2). */

export const RECORDING_STATUS = {
  /** Screen is ready, nothing recorded yet (Main Flow step 2). */
  idle: 'idle',
  /** Microphone is capturing (Main Flow step 3). */
  recording: 'recording',
  /** Recording finished and handed over as input for AI processing (Main Flow steps 5-6). */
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
