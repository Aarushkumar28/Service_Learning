// story: e02s06
import {
  alphabetWritingPracticeTemplate,
  type AlphabetWritingPracticeTemplate,
} from './alphabet-writing-practice';
import {
  matchTheFollowingTemplate,
  type MatchPair,
  type MatchTheFollowingTemplate,
} from './match-the-following';
import {
  whichIsBiggerTemplate,
  type SizeComparison,
  type WhichIsBiggerTemplate,
} from './which-is-bigger';

export type TemplateId = 'alphabet' | 'match' | 'bigger';

export type WorksheetTemplate =
  | AlphabetWritingPracticeTemplate
  | MatchTheFollowingTemplate
  | WhichIsBiggerTemplate;

export interface TemplateSelection {
  templateId: TemplateId;
  letters: string;
  pairs: string;
  comparisons: string;
  fontSize: number;
}

const TRACE_COUNT = 3;

export function parsePairs(text: string): MatchPair[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [left, ...rest] = line.split('=');
      return { left: (left || '').trim(), right: rest.join('=').trim() };
    })
    .filter((pair) => pair.left && pair.right);
}

export function parseComparisons(text: string): SizeComparison[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [valueA, valueB] = line.split('|').map((part) => part.trim());
      return { valueA, valueB };
    })
    .filter((comparison) => comparison.valueA && comparison.valueB);
}

export function buildTemplate({
  templateId,
  letters,
  pairs,
  comparisons,
  fontSize,
}: TemplateSelection): WorksheetTemplate {
  if (templateId === 'alphabet') {
    const items = letters
      .split('')
      .map((character) => character.trim())
      .filter(Boolean)
      .map((character) => ({ character, traceCount: TRACE_COUNT }));
    return { ...alphabetWritingPracticeTemplate, defaultLetters: items, defaultFontSize: fontSize };
  }
  if (templateId === 'match') {
    return { ...matchTheFollowingTemplate, defaultPairs: parsePairs(pairs), defaultFontSize: fontSize };
  }
  return {
    ...whichIsBiggerTemplate,
    defaultComparisons: parseComparisons(comparisons),
    defaultFontSize: fontSize,
  };
}

export function templateHasContent(template: WorksheetTemplate): boolean {
  if ('defaultLetters' in template) return template.defaultLetters.length > 0;
  if ('defaultPairs' in template) return template.defaultPairs.length > 0;
  return template.defaultComparisons.length > 0;
}
