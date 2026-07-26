import * as ImagePicker from 'expo-image-picker';

/**
 * Raw image returned by the OS camera / photo library picker, before compression.
 */
export interface PickedImage {
  uri: string;
  width: number;
  height: number;
}

const IMAGE_PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  // No compression here — compression is a separate, explicit step (BR1.1) owned by ImageFileDataSource.
  quality: 1,
  allowsMultipleSelection: false,
};

/**
 * Device image capture (camera + photo library) via `expo-image-picker`.
 * Only MealRepository may call this — Screens/Stores go through the Repository (ADR-004).
 */
export const imagePickerDataSource = {
  async requestCameraPermission(): Promise<boolean> {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    return granted;
  },

  async requestMediaLibraryPermission(): Promise<boolean> {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return granted;
  },

  /** Returns `null` when the user cancels without taking a photo. */
  async launchCamera(): Promise<PickedImage | null> {
    const result = await ImagePicker.launchCameraAsync(IMAGE_PICKER_OPTIONS);
    return toPickedImage(result);
  },

  /** Returns `null` when the user closes the picker without selecting a photo. */
  async launchMediaLibrary(): Promise<PickedImage | null> {
    const result = await ImagePicker.launchImageLibraryAsync(IMAGE_PICKER_OPTIONS);
    return toPickedImage(result);
  },
};

function toPickedImage(result: ImagePicker.ImagePickerResult): PickedImage | null {
  if (result.canceled) {
    return null;
  }

  const asset = result.assets[0];
  if (!asset) {
    return null;
  }

  return { uri: asset.uri, width: asset.width, height: asset.height };
}
