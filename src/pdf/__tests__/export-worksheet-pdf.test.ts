// story: e01s04
// story: e02s03
import type { WorksheetPrintOptions } from '../export-worksheet-pdf';

jest.mock('expo-print', () => ({
  printToFileAsync: jest.fn(async () => ({
    uri: 'file:///tmp/test.pdf',
    numberOfPages: 1,
    base64: 'JVBERi0=',
  })),
}));

jest.mock('expo-file-system/legacy', () => ({
  cacheDirectory: 'file:///scoped-cache/',
  EncodingType: { Base64: 'base64' },
  writeAsStringAsync: jest.fn(async () => undefined),
}));

// Loaded via require in beforeAll (not top-level await, not static import) so
// this suite runs under both runners: Bun registers jest.mock calls before the
// load, Jest hoists them, and both provide CommonJS require.
declare const require: <T>(id: string) => T;
let exportWorksheetPdf: (typeof import('../export-worksheet-pdf'))['exportWorksheetPdf'];
let Print: typeof import('expo-print');
let FileSystem: typeof import('expo-file-system/legacy');

beforeAll(() => {
  exportWorksheetPdf = require<typeof import('../export-worksheet-pdf')>('../export-worksheet-pdf').exportWorksheetPdf;
  Print = require<typeof import('expo-print')>('expo-print');
  FileSystem = require<typeof import('expo-file-system/legacy')>('expo-file-system/legacy');
});

export {};

describe('exportWorksheetPdf', () => {
  it('asks expo-print for base64 so the PDF can be written without a cross-sandbox read', async () => {
    await exportWorksheetPdf('<h1>Test Worksheet</h1>');

    expect(Print.printToFileAsync).toHaveBeenCalledWith({
      html: '<h1>Test Worksheet</h1>',
      base64: true,
      width: 595,
      height: 842,
    });
  });

  const paperCases: [WorksheetPrintOptions, number, number][] = [
    [{ paper: 'a4', orientation: 'portrait' }, 595, 842],
    [{ paper: 'a4', orientation: 'landscape' }, 842, 595],
    [{ paper: 'letter', orientation: 'portrait' }, 612, 792],
    [{ paper: 'letter', orientation: 'landscape' }, 792, 612],
  ];

  it.each(paperCases)('passes the paper dimensions for %j', async (options, width, height) => {
    const html = '<h1>Paper settings</h1>';
    await exportWorksheetPdf(html, options);
    expect(Print.printToFileAsync).toHaveBeenLastCalledWith({ html, base64: true, width, height });
  });

  it('writes the PDF into the shareable cache directory and returns that uri', async () => {
    const result = await exportWorksheetPdf('<h1>Test Worksheet</h1>');

    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(
      expect.stringMatching(/^file:\/\/\/scoped-cache\/worksheet-\d+\.pdf$/),
      'JVBERi0=',
      { encoding: 'base64' },
    );
    expect(result.uri).toMatch(/^file:\/\/\/scoped-cache\/worksheet-\d+\.pdf$/);
  });

  it('throws when expo-print returns no base64 payload', async () => {
    const print = Print.printToFileAsync as jest.Mock;
    print.mockResolvedValueOnce({ uri: 'file:///tmp/test.pdf', numberOfPages: 1 });

    await expect(exportWorksheetPdf('<p>Empty</p>')).rejects.toThrow(
      'expo-print did not return base64 data',
    );
  });
});
