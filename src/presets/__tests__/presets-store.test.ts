// story: e02s05
import { createPresetsStore, type WorksheetPresetConfig } from '../presets-store';

const fileSystem = {
  documentDirectory: 'file:///documents/',
  getInfoAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
  moveAsync: jest.fn(),
};
let store: ReturnType<typeof createPresetsStore>;
const files = new Map<string, string>();
const uri = 'file:///documents/worksheet-presets.json';
const config: WorksheetPresetConfig = {
  templateId: 'match',
  content: ' red = apple\n green = pear  ',
  fontSize: 24.5,
  versionCount: 3,
};

beforeEach(() => {
  store = createPresetsStore(() => fileSystem);
  files.clear();
  fileSystem.getInfoAsync.mockImplementation(async (path) => ({
    exists: files.has(path), uri: path, isDirectory: false, size: 0, modificationTime: 0,
  }));
  fileSystem.readAsStringAsync.mockImplementation(async (path) => {
    const text = files.get(path);
    if (text === undefined) throw new Error('File missing');
    return text;
  });
  fileSystem.writeAsStringAsync.mockImplementation(async (path, value) => {
    files.set(path, value);
  });
  fileSystem.moveAsync.mockImplementation(async ({ from, to }) => {
    const value = files.get(from);
    if (value === undefined) throw new Error('File missing');
    files.set(to, value);
    files.delete(from);
  });
});

it('round-trips the full config in a versioned document under the app documents directory', async () => {
  const preset = await store.savePreset('Color matching', config);
  expect(await store.listPresets()).toEqual([preset]);
  expect(await store.loadPreset('Color matching')).toEqual({ name: 'Color matching', config });
  expect(files.get(uri)).toBe(JSON.stringify({ version: 1, presets: [preset] }));
  expect(files.size).toBe(1);
});

it('handles missing and corrupt files and lets teachers save again', async () => {
  expect(await store.listPresets()).toEqual([]);
  files.set(uri, '{broken');
  expect(await store.listPresets()).toEqual([]);
  expect(await store.loadPreset('Missing')).toBeNull();
  await store.savePreset('Recovered', config);
  expect(await store.listPresets()).toHaveLength(1);
});

it('rejects duplicate trimmed names and deletes existing presets only', async () => {
  await store.savePreset('  Color matching ', config);
  await expect(store.savePreset('Color matching', config)).rejects.toThrow('already exists');
  expect(await store.deletePreset('Missing')).toBe(false);
  expect(await store.deletePreset(' Color matching ')).toBe(true);
  expect(await store.listPresets()).toEqual([]);
});

it('keeps both entries when saves are started concurrently', async () => {
  await Promise.all([store.savePreset('First', config), store.savePreset('Second', config)]);
  expect((await store.listPresets()).map(({ name }) => name)).toEqual(['First', 'Second']);
});

it('preserves the saved file on replacement failure and allows a retry', async () => {
  await store.savePreset('First', config);
  fileSystem.moveAsync.mockRejectedValueOnce(new Error('Move failed'));
  await expect(store.savePreset('Second', config)).rejects.toThrow('Move failed');
  expect((await store.listPresets()).map(({ name }) => name)).toEqual(['First']);
  await store.savePreset('Second', config);
  expect(await store.listPresets()).toHaveLength(2);
});

it('recovers a staged document when its old primary file is missing', async () => {
  await store.savePreset('First', config);
  files.set(`${uri}.tmp`, files.get(uri) ?? '');
  files.delete(uri);
  expect((await store.listPresets()).map(({ name }) => name)).toEqual(['First']);
  await store.savePreset('Second', config);
  expect(await store.listPresets()).toHaveLength(2);
  expect(files.size).toBe(1);
});
