import { sqliteDailyGoalDataSource } from '@/data/datasources/SqliteDailyGoalDataSource';
import { AppError, ERROR_CODES } from '@/lib/errors';
import { dailyGoalRowSchema } from '../schemas';
import type { DailyGoal } from '../types';

/**
 * The `DailyGoalService` participant of US-6.2_spec.md §3, modelled as a Repository the same way
 * US-6.1 mapped `LocaleService` onto `LocaleSettingRepository`. It is the only seam allowed to reach
 * `SqliteDailyGoalDataSource` (ADR-004).
 *
 * Deciding between an insert and an update is NOT done here: the singleton `CHECK (id = 1)` plus the
 * UPSERT in the Data Source make both halves of BR-US6.2-1 one statement, so there is no read-then-
 * branch race to get wrong.
 */
export interface DailyGoalRepository {
  /**
   * The stored goal, or `null` when it has never been set (Main Flow step 2, branch 5b — the form
   * then opens empty rather than inventing a default).
   *
   * A read failure propagates: §6 maps anything unexpected onto the SYS-001 fallback, and the screen
   * still renders an empty form so the user can set a goal anyway.
   */
  getDailyGoal(): Promise<DailyGoal | null>;

  /**
   * Writes the goal — creating it the first time, overwriting it afterwards (BR-US6.2-1) — and
   * returns it as actually stored.
   *
   * @throws {AppError} VAL-002 (`DAILY_GOAL_INVALID_VALUE`) when a value is not a finite number ≥ 0.
   * @throws {AppError} SETTINGS-002 (`DAILY_GOAL_SAVE_FAILED`) when the write itself fails.
   */
  saveDailyGoal(goal: DailyGoal): Promise<DailyGoal>;
}

export const dailyGoalRepository: DailyGoalRepository = {
  getDailyGoal: async () => {
    const row = await sqliteDailyGoalDataSource.findGoal();

    if (row === null) {
      return null;
    }

    const parsed = dailyGoalRowSchema.safeParse(row);

    return parsed.success ? parsed.data : null;
  },

  saveDailyGoal: async (goal) => {
    // Defence in depth: the form already blocks an invalid submit (§10), but a Repository must not
    // trust its caller (`.claude/rules/security.md`). The DB `CHECK` constraints are the third layer.
    const parsed = dailyGoalRowSchema.safeParse(goal);

    if (!parsed.success) {
      throw new AppError(
        ERROR_CODES.DAILY_GOAL_INVALID_VALUE,
        `Refused to store an invalid DailyGoal: ${parsed.error.message}`,
      );
    }

    let stored;

    try {
      stored = await sqliteDailyGoalDataSource.upsertGoal(parsed.data);
    } catch (error) {
      throw new AppError(
        ERROR_CODES.DAILY_GOAL_SAVE_FAILED,
        `Failed to persist the daily goal: ${String(error)}`,
      );
    }

    return {
      calories: stored.calories,
      protein: stored.protein,
      fat: stored.fat,
      carbs: stored.carbs,
    };
  },
};
