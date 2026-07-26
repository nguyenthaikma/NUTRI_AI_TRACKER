import dayjs from 'dayjs';
import { AppError, ERROR_CODES } from '@/lib/errors';
import type { TextMealDraft } from '../types';

/**
 * `MealTextCaptureService` from US-1.3_spec.md §3 — modelled as a Repository so the text input
 * method shares the seam shape of `MealVoiceCaptureRepository` (ADR-004). Screens, stores and
 * hooks call this interface only.
 *
 * US-1.3 has no Data Source at all: the description never leaves memory and nothing is written to
 * `expo-sqlite` (BR-US1.3-2, spec §3 "Không có participant `Database`"). The method is async
 * because this is the exact seam US-2.1 replaces with the AI nutrition call, which will be
 * asynchronous and network-bound (NFR1 network check belongs there, not here).
 */
export interface MealTextCaptureRepository {
  /**
   * Accepts a validated meal description and returns the draft handed over to AI processing.
   *
   * @throws {AppError} VAL-001 when the description is empty or whitespace only (BR-US1.3-1).
   *   The form blocks this case first; the check here is defence in depth for any other caller
   *   (`.claude/rules/security.md`: validate input explicitly, never via assertions).
   */
  captureDescription(description: string): Promise<TextMealDraft>;
}

export const mealTextCaptureRepository: MealTextCaptureRepository = {
  captureDescription: async (description) => {
    const trimmed = description.trim();

    if (trimmed.length === 0) {
      throw new AppError(
        ERROR_CODES.MEAL_TEXT_DESCRIPTION_EMPTY,
        'Meal description is empty or whitespace only',
      );
    }

    return { description: trimmed, enteredAt: dayjs().toISOString() };
  },
};
