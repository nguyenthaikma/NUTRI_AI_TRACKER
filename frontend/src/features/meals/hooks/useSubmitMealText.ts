import { useMutation } from '@tanstack/react-query';
import { mealTextCaptureRepository } from '../repositories/MealTextCaptureRepository';
import { useMealStore } from '../store';
import type { TextMealDraft } from '../types';

/**
 * Hands a typed meal description over as the input of the meal being logged
 * (US-1.3 Main Flow steps 4-5).
 *
 * Data access goes through `mealTextCaptureRepository` (ADR-004). The resulting draft is parked in
 * the meal draft store for AI processing (US-2.1) — nothing is persisted here (BR-US1.3-2).
 */
export function useSubmitMealText() {
  const setTextDraft = useMealStore((state) => state.setTextDraft);

  return useMutation<TextMealDraft, Error, string>({
    mutationFn: (description) => mealTextCaptureRepository.captureDescription(description),
    onSuccess: (draft) => setTextDraft(draft),
  });
}
