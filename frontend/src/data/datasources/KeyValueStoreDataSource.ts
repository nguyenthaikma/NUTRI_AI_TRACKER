import Storage from 'expo-sqlite/kv-store';

/**
 * Key-value Data Source — `expo-sqlite/kv-store`, the AsyncStorage-compatible store that ships with
 * the `expo-sqlite` dependency already in use (no new package). On-device only, per ADR-002.
 *
 * Meant for small settings values that are NOT rows of `docs/database/schema.md` (which defines only
 * `meals` and `daily_goals`) — see US-6.1_spec.md §8.5.
 *
 * Only Repositories may call this (ADR-004): Screens, hooks and stores go through a Repository.
 * Failures are deliberately left to propagate — each Repository maps them to its own catalog code.
 */
export const keyValueStoreDataSource = {
  getItem: (key: string): Promise<string | null> => Storage.getItemAsync(key),
  setItem: (key: string, value: string): Promise<void> => Storage.setItemAsync(key, value),
};
