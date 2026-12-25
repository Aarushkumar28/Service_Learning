// story: e01s04
// story: e02s04
import { generateMultipleVersions } from '../generate-multiple-versions';
import { alphabetWritingPracticeTemplate } from '../../templates/alphabet-writing-practice';
import { matchTheFollowingTemplate } from '../../templates/match-the-following';
import { whichIsBiggerTemplate } from '../../templates/which-is-bigger';
import { renderAlphabetWorksheet } from '../render-alphabet-worksheet';

function columnValues(html: string, className: string): string[] {
  const span = new RegExp(`<span class="${className}">([^<]*)</span>`, 'g');
  return [...html.matchAll(span)].map(([, value]) => value);
}

describe('generateMultipleVersions', () => {
  it('produces the requested number of versions', () => {
    const versions = generateMultipleVersions(alphabetWritingPracticeTemplate, 3);
    expect(versions.length).toBe(3);
  });

  it('each version is a valid worksheet HTML string', () => {
    const versions = generateMultipleVersions(alphabetWritingPracticeTemplate, 2);
    for (const html of versions) {
      expect(typeof html).toBe('string');
      expect(html.length).toBeGreaterThan(0);
      expect(html).toContain(alphabetWritingPracticeTemplate.name);
    }
  });

  it('produces different content across versions when count > 1', () => {
    const versions = generateMultipleVersions(alphabetWritingPracticeTemplate, 5);
    const unique = new Set(versions);
    expect(unique.size).toBeGreaterThan(1);
  });

  it('returns at least one version when count is 1', () => {
    const versions = generateMultipleVersions(alphabetWritingPracticeTemplate, 1);
    expect(versions.length).toBe(1);
  });

  it('produces repeatable versions with the same seed and varies their order with a different seed', () => {
    const letters = (seed: number): string[][] =>
      generateMultipleVersions(alphabetWritingPracticeTemplate, 3, seed).map((html) =>
        columnValues(html, 'letter'),
      );

    const firstRun = letters(0);
    expect(firstRun).toEqual([
      ['E', 'C', 'D', 'A', 'B'],
      ['A', 'D', 'B', 'E', 'C'],
      ['B', 'D', 'A', 'E', 'C'],
    ]);
    expect(letters(0)).toEqual(firstRun);
    expect(letters(1)).not.toEqual(firstRun);
  });

  it('keeps custom letters, duplicates, and their trace counts in every version', () => {
    const template = {
      ...alphabetWritingPracticeTemplate,
      defaultLetters: [
        { character: 'Z', traceCount: 2 },
        { character: 'Q', traceCount: 1 },
        { character: 'Z', traceCount: 4 },
      ],
    };
    Object.freeze(template.defaultLetters);

    for (const html of generateMultipleVersions(template, 3, 12)) {
      const rows = html.split('<div class="trace-line">').slice(1);
      const entries = rows.map((row) => {
        const [letter] = columnValues(row, 'letter');
        const count = [...row.matchAll(/class="trace"/g)].length;
        return `${letter}:${count}`;
      });
      expect(entries.sort()).toEqual(['Q:1', 'Z:2', 'Z:4']);
    }
  });

  it('keeps the matching left column in place and reshuffles the right column', () => {
    const template = {
      ...matchTheFollowingTemplate,
      defaultPairs: [
        { left: 'Circle', right: 'Round' },
        { left: 'Square', right: 'Four' },
        { left: 'Triangle', right: 'Three' },
        { left: 'Rectangle', right: 'Four' },
      ],
    };
    const versions = generateMultipleVersions(template, 4, 42);

    for (const html of versions) {
      expect(columnValues(html, 'left')).toEqual(['Circle', 'Square', 'Triangle', 'Rectangle']);
      expect(columnValues(html, 'right').sort()).toEqual(['Four', 'Four', 'Round', 'Three']);
    }
    expect(new Set(versions).size).toBeGreaterThan(1);
  });

  it('shuffles comparisons while preserving their value pairs and duplicates', () => {
    const template = {
      ...whichIsBiggerTemplate,
      defaultComparisons: [
        { valueA: '12', valueB: '9' },
        { valueA: '45', valueB: '7' },
        { valueA: '12', valueB: '9' },
      ],
    };
    const versions = generateMultipleVersions(template, 4, 42);

    for (const html of versions) {
      const right = columnValues(html, 'value-b');
      const pairs = columnValues(html, 'value-a').map((left, index) => `${left}:${right[index]}`);
      expect(pairs.sort()).toEqual(['12:9', '12:9', '45:7']);
    }
    expect(new Set(versions).size).toBeGreaterThan(1);
  });

  it('preserves the original HTML when there is only one version or one item', () => {
    const template = {
      ...alphabetWritingPracticeTemplate,
      defaultLetters: [{ character: 'Z', traceCount: 2 }, { character: 'Q', traceCount: 1 }],
    };
    expect(generateMultipleVersions(template, 1, 42)).toEqual([renderAlphabetWorksheet(template)]);

    const singleItem = { ...template, defaultLetters: template.defaultLetters.slice(0, 1) };
    expect(generateMultipleVersions(singleItem, 3, 42)).toEqual(
      Array(3).fill(renderAlphabetWorksheet(singleItem)),
    );
  });
});
