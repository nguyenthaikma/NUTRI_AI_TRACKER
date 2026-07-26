import { imageFileDataSource } from '@/data/datasources/ImageFileDataSource';
import { imagePickerDataSource } from '@/data/datasources/ImagePickerDataSource';
import { MEAL_ERROR_CODES, MealCaptureError } from '../errors';
import type { CapturedMealImage, MealImageSource } from '../types';

/**
 * Single data-access entry point for the meals feature (ADR-004).
 * Screens and stores call this — never the data sources directly.
 */
export const mealRepository = {
  /**
   * Runs Main Flow steps 2→4: ask for the OS permission, open the camera or the
   * photo library, then compress whatever came back (BR-US1.1-1).
   *
   * Returns `null` when the user cancels the picker — that is a normal outcome,
   * not an error (AC-3 / BR-US1.1-2).
   *
   * @throws {MealCaptureError} MEAL-001 / MEAL-002 (permission denied),
   *   MEAL-003 (compression failed).
   */
  async captureMealImage(source: MealImageSource): Promise<CapturedMealImage | null> {
    const granted =
      source === 'camera'
        ? await imagePickerDataSource.requestCameraPermission()
        : await imagePickerDataSource.requestMediaLibraryPermission();

    if (!granted) {
      throw new MealCaptureError(
        source === 'camera'
          ? MEAL_ERROR_CODES.CAMERA_PERMISSION_DENIED
          : MEAL_ERROR_CODES.PHOTO_LIBRARY_PERMISSION_DENIED,
      );
    }

    const picked =
      source === 'camera'
        ? await imagePickerDataSource.launchCamera()
        : await imagePickerDataSource.launchMediaLibrary();

    if (!picked) {
      return null;
    }

    try {
      const compressed = await imageFileDataSource.compressImage(picked);
      return { uri: compressed.uri, source };
    } catch (error) {
      throw new MealCaptureError(MEAL_ERROR_CODES.IMAGE_COMPRESSION_FAILED, error);
    }
  },
};
