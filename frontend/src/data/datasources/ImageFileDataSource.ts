import * as FileSystem from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const MEAL_IMAGES_DIR = `${FileSystem.documentDirectory}meal-images/`;

/**
 * Compression settings for BR1.1 (compress before handing the image to AI processing).
 * PRD/SAD state the rule but not the numbers (PRD §10 open item) — these are the
 * implementation defaults: width capped at 1024px, JPEG quality 0.7.
 */
const COMPRESSED_MAX_WIDTH = 1024;
const COMPRESSED_QUALITY = 0.7;

export interface CompressedImage {
  uri: string;
  width: number;
  height: number;
}

export const imageFileDataSource = {
  async ensureDirExists(): Promise<void> {
    const info = await FileSystem.getInfoAsync(MEAL_IMAGES_DIR);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(MEAL_IMAGES_DIR, { intermediates: true });
    }
  },

  /**
   * Compresses a captured image (BR1.1). Images narrower than the cap are only
   * re-encoded, never upscaled. Throws when `expo-image-manipulator` fails — the
   * caller maps that to MEAL-003.
   */
  async compressImage(image: { uri: string; width: number }): Promise<CompressedImage> {
    const context = ImageManipulator.manipulate(image.uri);

    if (image.width > COMPRESSED_MAX_WIDTH) {
      context.resize({ width: COMPRESSED_MAX_WIDTH });
    }

    const rendered = await context.renderAsync();
    const result = await rendered.saveAsync({
      compress: COMPRESSED_QUALITY,
      format: SaveFormat.JPEG,
    });

    return { uri: result.uri, width: result.width, height: result.height };
  },

  // TODO: saveImage/getImage/deleteImage khi implement US-2.1 (lưu bữa ăn sau khi AI xử lý xong)
};
