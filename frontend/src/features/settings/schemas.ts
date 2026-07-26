import { z } from 'zod';
import { APP_LOCALES } from '@/i18n/appLocale';

/**
 * Validation boundary for the persisted locale (`.claude/rules/security.md`: validate input at the
 * boundary). The stored string is untrusted — it may come from an older build, a partial write or a
 * manual edit of the device store — so an unknown value must never reach the i18n runtime and is
 * treated as "no choice saved yet" instead.
 *
 * US-6.1_spec.md §9 has no field-level rules: there is no free-text input, only these two values.
 */
export const appLocaleSchema = z.enum(APP_LOCALES);
