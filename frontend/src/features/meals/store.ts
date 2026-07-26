import { create } from 'zustand';
import type { CapturedMealImage } from './types';

/**
 * Draft state for the meal currently being logged (SAD §6.1 `MealStore`).
 *
 * Holds the compressed image in memory only — this is the hand-off point to the
 * AI processing flow (US-2.1). Nothing here is persisted: cancelling or discarding
 * leaves no trace (BR-US1.1-2, BR-US1.1-3).
 */
interface MealDraftState {
  pendingImage: CapturedMealImage | null;
  setPendingImage: (image: CapturedMealImage) => void;
  clearPendingImage: () => void;
}

export const useMealStore = create<MealDraftState>((set) => ({
  pendingImage: null,
  setPendingImage: (image) => set({ pendingImage: image }),
  clearPendingImage: () => set({ pendingImage: null }),
}));
