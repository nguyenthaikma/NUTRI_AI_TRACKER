import { create } from 'zustand';
import type { VoiceRecordingDraft } from './types';

/**
 * In-memory draft of the meal being logged (BR-US1.2-2).
 *
 * Deliberately NOT persisted: the recording is only an input for the AI step (US-2.1), and no meal
 * exists until that step succeeds. This is client/UI state, so Zustand — not TanStack Query — owns
 * it; the recording lifecycle itself goes through `MealVoiceCaptureRepository`.
 */
interface MealDraftState {
  voiceDraft: VoiceRecordingDraft | null;
  setVoiceDraft: (draft: VoiceRecordingDraft) => void;
  clearVoiceDraft: () => void;
}

export const useMealDraftStore = create<MealDraftState>((set) => ({
  voiceDraft: null,
  setVoiceDraft: (draft) => set({ voiceDraft: draft }),
  clearVoiceDraft: () => set({ voiceDraft: null }),
}));
