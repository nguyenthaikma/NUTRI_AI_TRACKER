import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toAppErrorCode, type AppError, type AppErrorCode } from '@/lib/errors';
import { mealVoiceCaptureRepository } from '../repositories/MealVoiceCaptureRepository';
import { MIN_RECORDING_DURATION_MS } from '../constants';
import { useMealDraftStore } from '../store';
import { RECORDING_STATUS, type RecordingStatus, type VoiceRecordingDraft } from '../types';

interface UseVoiceRecorderResult {
  status: RecordingStatus;
  durationMillis: number;
  /** True once the recording is long enough to submit (US-1.2_spec.md §10). */
  canFinish: boolean;
  /** True while a start/finish/cancel operation is in flight. */
  isBusy: boolean;
  /** Error catalog code to surface, or null when there is nothing to report. */
  errorCode: AppErrorCode | null;
  /** The finished recording handed over to the AI step (US-2.1). */
  draft: VoiceRecordingDraft | null;
  start: () => void;
  finish: () => void;
  cancel: () => void;
}

/**
 * Owns the recording lifecycle for SCR_MEAL_002: permission → record → finish/cancel.
 * All data access goes through `mealVoiceCaptureRepository` (ADR-004).
 */
export function useVoiceRecorder(): UseVoiceRecorderResult {
  const [status, setStatus] = useState<RecordingStatus>(RECORDING_STATUS.idle);
  const [durationMillis, setDurationMillis] = useState(0);
  const [errorCode, setErrorCode] = useState<AppErrorCode | null>(null);

  const draft = useMealDraftStore((state) => state.voiceDraft);
  const setVoiceDraft = useMealDraftStore((state) => state.setVoiceDraft);
  const clearVoiceDraft = useMealDraftStore((state) => state.clearVoiceDraft);

  const statusRef = useRef<RecordingStatus>(status);
  statusRef.current = status;

  const resetToIdle = (code: AppErrorCode | null) => {
    setStatus(RECORDING_STATUS.idle);
    setDurationMillis(0);
    setErrorCode(code);
  };

  /** MEAL-005: the OS interrupted an in-flight recording (AC-4). */
  const handleRecordingFailure = (error: AppError) => resetToIdle(error.code);

  const startMutation = useMutation({
    mutationFn: () =>
      mealVoiceCaptureRepository.startRecording({
        onProgress: setDurationMillis,
        onFailure: handleRecordingFailure,
      }),
    onSuccess: () => setStatus(RECORDING_STATUS.recording),
    // MEAL-004 (permission denied) or MEAL-005 (recorder failed to start).
    onError: (error) => resetToIdle(toAppErrorCode(error)),
  });

  const finishMutation = useMutation({
    mutationFn: () => mealVoiceCaptureRepository.finishRecording(),
    onSuccess: (result) => {
      setVoiceDraft(result);
      setStatus(RECORDING_STATUS.completed);
    },
    onError: (error) => resetToIdle(toAppErrorCode(error)),
  });

  const cancelMutation = useMutation({
    mutationFn: () => mealVoiceCaptureRepository.cancelRecording(),
    // BR-US1.2-1: cancelling is normal behaviour — drop the draft, never show an error.
    onSettled: () => {
      clearVoiceDraft();
      resetToIdle(null);
    },
  });

  // Leaving the screen mid-recording (hardware back, gesture) must release the partial recording.
  useEffect(
    () => () => {
      if (statusRef.current === RECORDING_STATUS.recording) {
        void mealVoiceCaptureRepository.cancelRecording();
      }
    },
    [],
  );

  return {
    status,
    durationMillis,
    canFinish: status === RECORDING_STATUS.recording && durationMillis >= MIN_RECORDING_DURATION_MS,
    isBusy: startMutation.isPending || finishMutation.isPending || cancelMutation.isPending,
    errorCode,
    draft,
    start: () => {
      setErrorCode(null);
      setDurationMillis(0);
      startMutation.mutate();
    },
    finish: () => finishMutation.mutate(),
    cancel: () => cancelMutation.mutate(),
  };
}
