import * as SQLite from 'expo-sqlite';

/**
 * The single on-device SQLite connection (ADR-002: client-only MVP, `expo-sqlite`).
 *
 * `docs/database/schema.md` defines `meals` and `daily_goals` as two tables of ONE database, so the
 * handle is opened here once and shared by every SQLite Data Source. Opening a second database file
 * per Data Source would make a future cross-table read (Dashboard, US-4.1) impossible.
 *
 * Only Data Sources in this folder may import this handle — Repositories go through a Data Source,
 * Screens/hooks/stores go through a Repository (ADR-004).
 */
export const db = SQLite.openDatabaseSync('nutriaitracker.db');
