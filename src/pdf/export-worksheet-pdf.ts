// story: e01s04
// story: e02s03
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system/legacy';

export interface WorksheetPrintOptions {
  paper: 'a4' | 'letter';
  orientation: 'portrait' | 'landscape';
}

const PAPER_SIZES = {
  a4: { width: 595, height: 842 },
  letter: { width: 612, height: 792 },
};

/**
 * `expo-print` writes to the app-wide cache on Android, which Expo Go's scoped
 * file-permission service refuses to read from. Writing the base64 payload into
 * `expo-file-system`'s cache keeps the shared file inside the allowed sandbox.
 */
async function writeShareablePdf(base64: string): Promise<string> {
  const cacheDirectory = FileSystem.cacheDirectory;
  if (!cacheDirectory) {
    throw new Error('Cannot export worksheet PDF: the file system cache directory is unavailable.');
  }
  const uri = `${cacheDirectory}worksheet-${Date.now()}.pdf`;
  await FileSystem.writeAsStringAsync(uri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return uri;
}

export async function exportWorksheetPdf(
  html: string,
  { paper, orientation }: WorksheetPrintOptions = { paper: 'a4', orientation: 'portrait' },
): Promise<{ uri: string }> {
  const portrait = PAPER_SIZES[paper];
  const size = orientation === 'landscape'
    ? { width: portrait.height, height: portrait.width }
    : portrait;
  const result = await Print.printToFileAsync({ html, base64: true, ...size });
  if (!result.base64) {
    throw new Error('Cannot export worksheet PDF: expo-print did not return base64 data.');
  }
  return { uri: await writeShareablePdf(result.base64) };
}
