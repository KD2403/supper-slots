// Web preview: photos are small data URLs inside the saved state.
import * as ImagePicker from 'expo-image-picker';

export const photoUri = (name: string) => name;
export const deletePhoto = (_: string) => {};

export async function getPhoto(from: 'camera' | 'library'): Promise<string | null | 'denied'> {
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'] };
  const got = await (from === 'camera' ? ImagePicker.launchCameraAsync(opts) : ImagePicker.launchImageLibraryAsync(opts));
  if (got.canceled) return null;
  const img = new Image();
  img.src = got.assets[0].uri;
  await img.decode();
  const k = Math.min(1, 560 / img.width);
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.72);
}
