import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('nutriaitracker.db');

/**
 * Skeleton — schema thật (bảng `meals`, cột cụ thể) tạo khi implement feature Meal Logging
 * theo `docs/database/schema.md`. KHÔNG tự suy diễn schema ở bước scaffold.
 */
export const sqliteMealDataSource = {
  init(): void {
    // TODO: CREATE TABLE meals (...) theo docs/database/schema.md
  },
};

export { db };
