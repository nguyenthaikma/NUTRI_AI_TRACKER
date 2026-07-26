import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { AppError, ERROR_CODES } from '@/lib/errors';

/**
 * Microphone Data Source (`expo-av`) — only Repositories may call it (ADR-004).
 *
 * The active recording is module state on purpose: the lifecycle must survive a screen unmount
 * (e.g. the user leaves mid-recording) so the temporary file can still be released.
 */

const PROGRESS_INTERVAL_MS = 200;

export interface AudioRecordingResult {
  uri: string;
  durationMillis: number;
}

export interface AudioRecordingHandlers {
  /** Called on every progress tick while recording. */
  onProgress?: (durationMillis: number) => void;
  /** Called when the OS interrupts an in-flight recording (MEAL-005). */
  onFailure?: (error: AppError) => void;
}

let activeRecording: Audio.Recording | null = null;

function internalMessage(error: unknown): string | undefined {
  return error instanceof Error ? error.message : undefined;
}

async function releaseAudioMode(): Promise<void> {
  await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: false });
}

export const audioRecordingDataSource = {
  /**
   * Requests microphone permission and starts recording.
   * Throws MEAL-004 when the OS denies permission, MEAL-005 when the recorder cannot start.
   */
  async start(handlers: AudioRecordingHandlers = {}): Promise<void> {
    const permission = await Audio.requestPermissionsAsync();
    if (!permission.granted) {
      throw new AppError(ERROR_CODES.MICROPHONE_PERMISSION_DENIED);
    }

    try {
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
        (status) => {
          if (status.mediaServicesDidReset) {
            handlers.onFailure?.(new AppError(ERROR_CODES.AUDIO_RECORDING_FAILED));
            return;
          }
          if (status.isRecording) {
            handlers.onProgress?.(status.durationMillis);
          }
        },
        PROGRESS_INTERVAL_MS,
      );
      activeRecording = recording;
    } catch (error) {
      await releaseAudioMode();
      throw new AppError(ERROR_CODES.AUDIO_RECORDING_FAILED, internalMessage(error));
    }
  },

  /** Stops recording and returns the finished temporary file. Throws MEAL-005 on failure. */
  async stop(): Promise<AudioRecordingResult> {
    const recording = activeRecording;
    if (!recording) {
      throw new AppError(ERROR_CODES.AUDIO_RECORDING_FAILED, 'No active recording to stop');
    }
    activeRecording = null;

    try {
      const status = await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      if (!uri) {
        throw new AppError(ERROR_CODES.AUDIO_RECORDING_FAILED, 'Recording produced no file URI');
      }
      return { uri, durationMillis: status.durationMillis };
    } catch (error) {
      throw error instanceof AppError
        ? error
        : new AppError(ERROR_CODES.AUDIO_RECORDING_FAILED, internalMessage(error));
    } finally {
      await releaseAudioMode();
    }
  },

  /**
   * Aborts an in-flight recording and deletes its partial file (BR-US1.2-1: a cancelled
   * recording is never kept). Safe to call when nothing is recording.
   */
  async cancel(): Promise<void> {
    const recording = activeRecording;
    if (!recording) {
      return;
    }
    activeRecording = null;

    try {
      await recording.stopAndUnloadAsync();
    } catch {
      // Already unloaded (e.g. the OS interrupted it) — nothing left to stop.
    }

    const uri = recording.getURI();
    await releaseAudioMode();

    if (uri) {
      await FileSystem.deleteAsync(uri, { idempotent: true });
    }
  },
};
