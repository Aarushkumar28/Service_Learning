// story: e02s05
import type * as FileSystem from 'expo-file-system/legacy';
import type { TemplateId } from '../templates/build-template';

export interface WorksheetPresetConfig {
  templateId: TemplateId;
  content: string;
  fontSize: number;
  versionCount: number;
}

export interface WorksheetPreset {
  name: string;
  config: WorksheetPresetConfig;
}

const FILE_NAME = 'worksheet-presets.json';
const FORMAT_VERSION = 1;
const TEMPLATE_IDS: readonly string[] = ['alphabet', 'match', 'bigger'] satisfies TemplateId[];
type PresetFileSystem = Pick<typeof FileSystem,
  'documentDirectory' | 'getInfoAsync' | 'readAsStringAsync' | 'writeAsStringAsync' | 'moveAsync'
>;

function presetFile(fs: PresetFileSystem): string {
  if (!fs.documentDirectory) {
    throw new Error('Worksheet presets require the app document directory.');
  }
  return `${fs.documentDirectory}${FILE_NAME}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isConfig(value: unknown): value is WorksheetPresetConfig {
  return isRecord(value)
    && typeof value.templateId === 'string' && TEMPLATE_IDS.includes(value.templateId)
    && typeof value.content === 'string'
    && typeof value.fontSize === 'number' && Number.isFinite(value.fontSize) && value.fontSize > 0
    && typeof value.versionCount === 'number' && Number.isSafeInteger(value.versionCount)
    && value.versionCount > 0;
}

function isPreset(value: unknown): value is WorksheetPreset {
  return isRecord(value) && typeof value.name === 'string' && value.name.trim() !== ''
    && isConfig(value.config);
}

function parsePresets(json: string): WorksheetPreset[] {
  let document: unknown;
  try {
    document = JSON.parse(json);
  } catch {
    return [];
  }
  if (!isRecord(document) || !Array.isArray(document.presets)) return [];
  if (document.version !== FORMAT_VERSION) return [];
  return document.presets.filter(isPreset);
}

async function readPresets(fs: PresetFileSystem, uri: string): Promise<WorksheetPreset[]> {
  const pending = `${uri}.tmp`;
  const primary = await fs.getInfoAsync(uri);
  if (primary.exists) return parsePresets(await fs.readAsStringAsync(uri));
  // A platform can remove the old file before completing a replacement.
  const recovery = await fs.getInfoAsync(pending);
  return recovery.exists ? parsePresets(await fs.readAsStringAsync(pending)) : [];
}

async function writePresets(fs: PresetFileSystem, uri: string, presets: WorksheetPreset[]): Promise<void> {
  const pending = `${uri}.tmp`;
  if (!(await fs.getInfoAsync(uri)).exists && (await fs.getInfoAsync(pending)).exists) {
    await fs.moveAsync({ from: pending, to: uri });
  }
  await fs.writeAsStringAsync(pending, JSON.stringify({ version: FORMAT_VERSION, presets }));
  await fs.moveAsync({ from: pending, to: uri });
}

export function createPresetsStore(getFileSystem: () => PresetFileSystem) {
  let pendingOperation: Promise<void> = Promise.resolve();

  function withStore<T>(operation: () => Promise<T>): Promise<T> {
    const result = pendingOperation.then(operation);
    // Readers and writers wait for any ongoing file replacement, even after a failure.
    pendingOperation = result.then(() => undefined, () => undefined);
    return result;
  }

  async function savePreset(name: string, config: WorksheetPresetConfig): Promise<WorksheetPreset> {
    const normalizedName = name.trim();
    if (!normalizedName) throw new TypeError('Enter a non-empty worksheet preset name.');
    if (!isConfig(config)) throw new TypeError('Enter a supported worksheet and positive font and version sizes.');
    const { templateId, content, fontSize, versionCount } = config;
    const preset = { name: normalizedName, config: { templateId, content, fontSize, versionCount } };
    return withStore(async () => {
      const fs = getFileSystem();
      const uri = presetFile(fs);
      const presets = await readPresets(fs, uri);
      if (presets.some((entry) => entry.name === normalizedName)) {
        throw new Error(`A worksheet preset named ${JSON.stringify(normalizedName)} already exists.`);
      }
      await writePresets(fs, uri, [...presets, preset]);
      return preset;
    });
  }

  async function listPresets(): Promise<WorksheetPreset[]> {
    return withStore(() => {
      const fs = getFileSystem();
      return readPresets(fs, presetFile(fs));
    });
  }

  async function loadPreset(name: string): Promise<WorksheetPreset | null> {
    const normalizedName = name.trim();
    return (await listPresets()).find((preset) => preset.name === normalizedName) ?? null;
  }

  async function deletePreset(name: string): Promise<boolean> {
    const normalizedName = name.trim();
    return withStore(async () => {
      const fs = getFileSystem();
      const uri = presetFile(fs);
      const presets = await readPresets(fs, uri);
      const remaining = presets.filter((preset) => preset.name !== normalizedName);
      if (remaining.length === presets.length) return false;
      await writePresets(fs, uri, remaining);
      return true;
    });
  }
  return { savePreset, listPresets, loadPreset, deletePreset };
}

export const { savePreset, listPresets, loadPreset, deletePreset } = createPresetsStore(
  () => require('expo-file-system/legacy') as typeof FileSystem,
);
