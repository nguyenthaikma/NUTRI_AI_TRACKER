import type { DailyGoalMacroField } from './types';

/**
 * The four inputs of SCR_SETTINGS_002, in the order US-6.2_spec.md §8.5 lists them
 * (Calories → Protein → Fat → Carbs). Declared at module scope so the array identity is stable
 * across renders.
 */
export const DAILY_GOAL_MACRO_FIELDS: readonly DailyGoalMacroField[] = [
  {
    name: 'calories',
    labelKey: 'settings.dailyGoal.caloriesLabel',
    testID: 'daily-goal-calories-input',
    errorTestID: 'daily-goal-calories-error',
  },
  {
    name: 'protein',
    labelKey: 'settings.dailyGoal.proteinLabel',
    testID: 'daily-goal-protein-input',
    errorTestID: 'daily-goal-protein-error',
  },
  {
    name: 'fat',
    labelKey: 'settings.dailyGoal.fatLabel',
    testID: 'daily-goal-fat-input',
    errorTestID: 'daily-goal-fat-error',
  },
  {
    name: 'carbs',
    labelKey: 'settings.dailyGoal.carbsLabel',
    testID: 'daily-goal-carbs-input',
    errorTestID: 'daily-goal-carbs-error',
  },
];
