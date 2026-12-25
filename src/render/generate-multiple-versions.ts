// story: e01s04
// story: e02s04
import type { WorksheetTemplate } from '../templates/build-template';
import { renderAlphabetWorksheet } from './render-alphabet-worksheet';
import { renderMatchTheFollowing } from './render-match-the-following';
import { renderWhichIsBigger } from './render-which-is-bigger';

const DEFAULT_SEED = 0;
const UINT32_RANGE = 2 ** 32;

// Mulberry32 keeps the shuffle reproducible across JavaScript runtimes.
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / UINT32_RANGE;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function renderVersion(template: WorksheetTemplate, random?: () => number): string {
  if ('defaultLetters' in template) {
    const { defaultLetters } = template;
    return renderAlphabetWorksheet({
      ...template,
      defaultLetters: random ? shuffle(defaultLetters, random) : defaultLetters,
    });
  }
  if ('defaultPairs' in template) {
    const { defaultPairs } = template;
    if (!random) return renderMatchTheFollowing(template);
    const rightColumn = shuffle(defaultPairs.map(({ right }) => right), random);
    return renderMatchTheFollowing({
      ...template,
      defaultPairs: defaultPairs.map(({ left }, index) => ({ left, right: rightColumn[index] })),
    });
  }
  const { defaultComparisons } = template;
  return renderWhichIsBigger({
    ...template,
    defaultComparisons: random ? shuffle(defaultComparisons, random) : defaultComparisons,
  });
}

export function generateMultipleVersions(
  template: WorksheetTemplate,
  count: number,
  seed: number = DEFAULT_SEED,
): string[] {
  const versionCount = Math.ceil(count);
  // A single worksheet preserves the teacher's original input order.
  const random = versionCount > 1 ? createSeededRandom(seed) : undefined;
  return Array.from({ length: versionCount }, () => renderVersion(template, random));
}
