import { useQuery } from '@tanstack/react-query';
import { dailyGoalRepository } from '../repositories/DailyGoalRepository';

export const goalKeys = {
  all: ['goals'] as const,
  daily: () => [...goalKeys.all, 'daily'] as const,
};

/**
 * Reads the stored DailyGoal so the form can pre-fill it (US-6.2 Main Flow step 2, branch 5a).
 *
 * `data` is `null` when nothing has ever been saved — that is a normal first-run outcome, not an
 * error, and the screen renders an empty form for it (branch 5b).
 */
export function useDailyGoal() {
  return useQuery({
    queryKey: goalKeys.daily(),
    queryFn: () => dailyGoalRepository.getDailyGoal(),
  });
}
