/**
 * Minimum recording length before "Kết thúc" is enabled (US-1.2_spec.md §10 UI Rules).
 *
 * SPEC GAP — the spec marks the threshold `[TBD: ngưỡng thời lượng tối thiểu]`. 1 second is used
 * as an interim value: long enough to reject an accidental tap, short enough not to block a real
 * one-word description. Pending BA confirmation.
 *
 * The spec also leaves a maximum recording length unconfirmed, so no upper bound is enforced.
 */
export const MIN_RECORDING_DURATION_MS = 1000;

export const MIN_RECORDING_DURATION_SECONDS = MIN_RECORDING_DURATION_MS / 1000;
