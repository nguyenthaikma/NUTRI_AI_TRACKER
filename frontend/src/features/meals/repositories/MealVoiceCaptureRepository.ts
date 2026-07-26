import dayjs from 'dayjs';
import {
  audioRecordingDataSource,
  type AudioRecordingHandlers,
} from '@/data/datasources/AudioRecordingDataSource';
import type { VoiceRecordingDraft } from '../types';

/**
 * `MealVoiceCaptureService` from US-1.2_spec.md §3 — implemented as a Repository because it is the
 * single data-access seam in front of the microphone Data Source (ADR-004). Screens and stores must
 * go through this interface, never `audioRecordingDataSource` directly.
 *
 * Scope stops at "recording ready": persisting the meal and calling the AI provider belong to
 * US-2.1 (BR-US1.2-2).
 */
export interface MealVoiceCaptureRepository {
  startRecording(handlers?: AudioRecordingHandlers): Promise<void>;
  finishRecording(): Promise<VoiceRecordingDraft>;
  cancelRecording(): Promise<void>;
}

export const mealVoiceCaptureRepository: MealVoiceCaptureRepository = {
  startRecording: (handlers) => audioRecordingDataSource.start(handlers),

  finishRecording: async () => {
    const { uri, durationMillis } = await audioRecordingDataSource.stop();

    return { uri, durationMillis, recordedAt: dayjs().toISOString() };
  },

  cancelRecording: () => audioRecordingDataSource.cancel(),
};
