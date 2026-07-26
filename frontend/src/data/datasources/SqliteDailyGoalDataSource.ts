import { db } from './SqliteDatabase';

/** One raw `daily_goals` row, snake_case exactly as stored (`docs/database/schema.md`). */
export interface DailyGoalRow {
  id: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  created_at: string;
  updated_at: string;
}

/** Macro values of a write — timestamps are decided by this Data Source, not by the caller. */
export interface DailyGoalMacroValues {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

/**
 * The `id` every row of this table must carry. `daily_goals` is a singleton table: the `CHECK (id = 1)`
 * constraint in `docs/database/schema.md` makes a second row impossible at the DB level, which is what
 * lets "create the first time" and "update afterwards" (US-6.2 BR-US6.2-1) share one UPSERT.
 */
const SINGLETON_ID = 1;

const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS daily_goals (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    calories REAL NOT NULL CHECK (calories >= 0),
    protein REAL NOT NULL CHECK (protein >= 0),
    fat REAL NOT NULL CHECK (fat >= 0),
    carbs REAL NOT NULL CHECK (carbs >= 0),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`;

/**
 * `created_at` is written only by the INSERT half: on conflict it is left untouched so it keeps
 * meaning "first time the goal was set" while `updated_at` tracks the latest edit (schema.md).
 */
const UPSERT_SQL = `
  INSERT INTO daily_goals (id, calories, protein, fat, carbs, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    calories = excluded.calories,
    protein = excluded.protein,
    fat = excluded.fat,
    carbs = excluded.carbs,
    updated_at = excluded.updated_at;
`;

/**
 * Created once per app session, then awaited by every operation. `CREATE TABLE IF NOT EXISTS` is
 * idempotent, so a lazy guard here is enough and no app-boot migration step is needed — this is the
 * first feature to touch a table of `docs/database/schema.md`.
 */
let schemaReady: Promise<void> | null = null;

function ensureSchema(): Promise<void> {
  schemaReady ??= db.execAsync(CREATE_TABLE_SQL);

  return schemaReady;
}

/**
 * `daily_goals` Data Source — the only place that speaks SQL for this table (ADR-004).
 *
 * Failures are deliberately left to propagate: the Repository maps them onto its own catalog code
 * (SETTINGS-002 for a failed write), the same way `KeyValueStoreDataSource` does for US-6.1.
 */
export const sqliteDailyGoalDataSource = {
  /** The stored goal, or `null` when it has never been set (`daily_goals` is still empty). */
  async findGoal(): Promise<DailyGoalRow | null> {
    await ensureSchema();

    return db.getFirstAsync<DailyGoalRow>('SELECT * FROM daily_goals WHERE id = ?;', SINGLETON_ID);
  },

  /**
   * Inserts the goal the first time and updates it every time after (BR-US6.2-1), then returns the
   * row as actually stored so the caller never has to assume the write succeeded.
   *
   * Values are bound as parameters, never concatenated into SQL (`.claude/rules/security.md`).
   */
  async upsertGoal(values: DailyGoalMacroValues): Promise<DailyGoalRow> {
    await ensureSchema();

    const now = new Date().toISOString();

    await db.runAsync(
      UPSERT_SQL,
      SINGLETON_ID,
      values.calories,
      values.protein,
      values.fat,
      values.carbs,
      now,
      now,
    );

    const stored = await db.getFirstAsync<DailyGoalRow>(
      'SELECT * FROM daily_goals WHERE id = ?;',
      SINGLETON_ID,
    );

    if (stored === null) {
      // Unreachable in practice: the UPSERT above either wrote the row or threw. Kept as an explicit
      // throw rather than a non-null assertion so a silent storage failure cannot pass as success.
      throw new Error('daily_goals row is missing right after a successful upsert');
    }

    return stored;
  },
};
