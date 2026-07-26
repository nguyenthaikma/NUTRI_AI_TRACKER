import * as FileSystem from 'expo-file-system';

const MEAL_IMAGES_DIR = `${FileSystem.documentDirectory}meal-images/`;

export const imageFileDataSource = {
  async ensureDirExists(): Promise<void> {
    const info = await FileSystem.getInfoAsync(MEAL_IMAGES_DIR);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(MEAL_IMAGES_DIR, { intermediates: true });
    }
  },

  // TODO: saveImage/getImage/deleteImage khi implement feature Meal Logging
};
