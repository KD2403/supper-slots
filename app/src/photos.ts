// Dish photos, kept in the app's own folder. Only the file name is saved: the folder's full path changes when iOS updates the app.
import { File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export const photoUri = (name: string) => new File(Paths.document, name).uri;

export function deletePhoto(name: string) {
  try {
    const f = new File(Paths.document, name);
    if (f.exists) f.delete();
  } catch { /* nothing to clean up */ }
}

/** Returns the stored photo name, null when the player backs out, or 'denied' without camera access. */
export async function getPhoto(from: 'camera' | 'library'): Promise<string | null | 'denied'> {
  if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return 'denied';
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  const got = await (from === 'camera' ? ImagePicker.launchCameraAsync(opts) : ImagePicker.launchImageLibraryAsync(opts));
  if (got.canceled) return null;
  const small = await (await ImageManipulator.manipulate(got.assets[0].uri).resize({ width: 1080 }).renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  const name = `dish-${Date.now()}.jpg`;
  await new File(small.uri).copy(new File(Paths.document, name));
  return name;
}
