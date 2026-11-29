import { Directory, File, Paths } from 'expo-file-system';

/**
 * Persist a scan photo into the app's document directory.
 *
 * Camera/gallery picks live in the OS cache, which Android can purge —
 * a diagnosis whose photo vanished would look broken in History. Copy
 * the file next to the app's own data instead and store that URI on
 * the diagnosis. Any failure falls back to the original URI: a photo
 * that might disappear beats a scan that fails to save.
 */
export async function persistScanPhoto(sourceUri: string, diagnosisId: string): Promise<string> {
  try {
    const dir = new Directory(Paths.document, 'diagnosis-photos');
    if (!dir.exists) dir.create();
    const ext = sourceUri.toLowerCase().includes('.png') ? 'png' : 'jpg';
    const dest = new File(dir, `${diagnosisId}.${ext}`);
    if (dest.exists) dest.delete();
    new File(sourceUri).copy(dest);
    return dest.uri;
  } catch {
    return sourceUri;
  }
}
