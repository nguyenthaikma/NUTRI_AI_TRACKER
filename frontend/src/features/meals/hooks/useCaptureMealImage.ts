import { useMutation } from '@tanstack/react-query';
import { mealRepository } from '../repositories/MealRepository';
import { useMealStore } from '../store';
import type { CapturedMealImage, MealImageSource } from '../types';

/**
 * Capture (camera or photo library) + compress a meal image, then park the
 * result in the meal draft store for AI processing (US-2.1).
 *
 * Resolves with `null` when the user cancelled — no draft is created (AC-3).
 */
export function useCaptureMealImage() {
  const setPendingImage = useMealStore((state) => state.setPendingImage);

  return useMutation<CapturedMealImage | null, Error, MealImageSource>({
    mutationFn: (source) => mealRepository.captureMealImage(source),
    onSuccess: (image) => {
      if (image) {
        setPendingImage(image);
      }
    },
  });
}
