// story: e02s06
import {
  buildTemplate,
  parseComparisons,
  parsePairs,
  templateHasContent,
} from '../build-template';

describe('parsePairs', () => {
  it('reads one left=right pair per line and trims blanks', () => {
    expect(parsePairs(' A = Ant \n\nB=Ball\n')).toEqual([
      { left: 'A', right: 'Ant' },
      { left: 'B', right: 'Ball' },
    ]);
  });

  it('keeps extra equals signs in the right side', () => {
    expect(parsePairs('x=a=b')).toEqual([{ left: 'x', right: 'a=b' }]);
  });

  it('drops lines without both sides', () => {
    expect(parsePairs('no equals\n=right\nleft=')).toEqual([]);
  });

  it('returns no pairs for empty input', () => {
    expect(parsePairs('')).toEqual([]);
  });
});

describe('parseComparisons', () => {
  it('reads itemA | itemB per line and trims blanks', () => {
    expect(parseComparisons(' Elephant | Mouse \n\nOcean|Pond\n')).toEqual([
      { valueA: 'Elephant', valueB: 'Mouse' },
      { valueA: 'Ocean', valueB: 'Pond' },
    ]);
  });

  it('drops lines without both sides', () => {
    expect(parseComparisons('only one\n|\nA|')).toEqual([]);
  });
});

describe('buildTemplate', () => {
  it('builds the alphabet template from letters, one trace set per character', () => {
    const template = buildTemplate({
      templateId: 'alphabet',
      letters: 'A B',
      pairs: '',
      comparisons: '',
      fontSize: 40,
    });
    expect(template).toMatchObject({
      id: 'alphabet-writing-practice',
      defaultFontSize: 40,
      defaultLetters: [
        { character: 'A', traceCount: 3 },
        { character: 'B', traceCount: 3 },
      ],
    });
  });

  it('builds the match template from parsed pairs', () => {
    const template = buildTemplate({
      templateId: 'match',
      letters: '',
      pairs: 'A=Ant\nB=Ball',
      comparisons: '',
      fontSize: 24,
    });
    expect(template).toMatchObject({
      id: 'match-the-following',
      defaultPairs: [
        { left: 'A', right: 'Ant' },
        { left: 'B', right: 'Ball' },
      ],
    });
  });

  it('builds the which-is-bigger template from parsed comparisons', () => {
    const template = buildTemplate({
      templateId: 'bigger',
      letters: '',
      pairs: '',
      comparisons: 'Elephant|Mouse',
      fontSize: 24,
    });
    expect(template).toMatchObject({
      id: 'which-is-bigger',
      defaultComparisons: [{ valueA: 'Elephant', valueB: 'Mouse' }],
    });
  });
});

describe('templateHasContent', () => {
  it('rejects an alphabet template with no letters', () => {
    const template = buildTemplate({
      templateId: 'alphabet',
      letters: '',
      pairs: '',
      comparisons: '',
      fontSize: 32,
    });
    expect(templateHasContent(template)).toBe(false);
  });

  it('rejects a match template with no pairs', () => {
    const template = buildTemplate({
      templateId: 'match',
      letters: '',
      pairs: '\n',
      comparisons: '',
      fontSize: 24,
    });
    expect(templateHasContent(template)).toBe(false);
  });

  it('accepts a template that has at least one item', () => {
    const template = buildTemplate({
      templateId: 'bigger',
      letters: '',
      pairs: '',
      comparisons: 'Whale|Goldfish',
      fontSize: 24,
    });
    expect(templateHasContent(template)).toBe(true);
  });
});
