import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dailyGoalRepository } from '../repositories/DailyGoalRepository';
import type { DailyGoal } from '../types';
import { goalKeys } from './useDailyGoal';

/**
 * Saves the DailyGoal — creating it the first time (AC-1) and overwriting it afterwards (AC-2).
 *
 * The cached goal is replaced with what the Repository actually stored, then invalidated so every
 * later reader (Dashboard, US-4.1) compares progress against the new target from this moment on
 * (BR-US6.2-3). Errors are left for the screen to map onto SETTINGS-002 / SYS-001 (§6).
 */
export function useSaveDailyGoal() {
  const queryClient = useQueryClient();

  return useMutation<DailyGoal, Error, DailyGoal>({
    mutationFn: (goal) => dailyGoalRepository.saveDailyGoal(goal),
    onSuccess: (stored) => {
      queryClient.setQueryData(goalKeys.daily(), stored);

      return queryClient.invalidateQueries({ queryKey: goalKeys.all });
    },
  });
}
