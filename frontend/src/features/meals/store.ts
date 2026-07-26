import { create } from 'zustand';
import type { CapturedMealImage, VoiceRecordingDraft } from './types';

/**
 * Draft state for the meal currently being logged (SAD §6.1 `MealStore`) — one store, one slice per
 * input method: image (US-1.1), voice (US-1.2).
 *
 * Holds the captured input in memory only — this is the hand-off point to the AI processing flow
 * (US-2.1). Nothing here is persisted: cancelling or discarding leaves no trace
 * (BR-US1.1-2, BR-US1.1-3, BR-US1.2-1, BR-US1.2-2). Client/UI state, so Zustand owns it, not
 * TanStack Query; the capture lifecycles themselves go through their Repositories.
 */
interface MealDraftState {
  pendingImage: CapturedMealImage | null;
  setPendingImage: (image: CapturedMealImage) => void;
  clearPendingImage: () => void;
  voiceDraft: VoiceRecordingDraft | null;
  setVoiceDraft: (draft: VoiceRecordingDraft) => void;
  clearVoiceDraft: () => void;
}

export const useMealStore = create<MealDraftState>((set) => ({
  pendingImage: null,
  setPendingImage: (image) => set({ pendingImage: image }),
  clearPendingImage: () => set({ pendingImage: null }),
  voiceDraft: null,
  setVoiceDraft: (draft) => set({ voiceDraft: draft }),
  clearVoiceDraft: () => set({ voiceDraft: null }),
}));
