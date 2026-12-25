// story: e01s04
// story: e02s03
import { renderMultipleVersionsHtml } from '../render-multiple';
import { renderAlphabetWorksheet } from '../render-alphabet-worksheet';
import { renderMatchTheFollowing } from '../render-match-the-following';
import { alphabetWritingPracticeTemplate } from '../../templates/alphabet-writing-practice';
import { matchTheFollowingTemplate } from '../../templates/match-the-following';

describe('renderMultipleVersionsHtml', () => {
  const alphabet = renderAlphabetWorksheet(alphabetWritingPracticeTemplate);
  const match = renderMatchTheFollowing(matchTheFollowingTemplate);

  it('combines pages into one printable document', () => {
    const html = renderMultipleVersionsHtml([alphabet, match]);
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('page-break-after');
    expect((html.match(/<section/g) || []).length).toBe(2);
  });

  it('keeps each page body content', () => {
    const html = renderMultipleVersionsHtml([alphabet, match]);
    expect(html).toContain(alphabetWritingPracticeTemplate.defaultLetters[0].character);
    expect(html).toContain(matchTheFollowingTemplate.defaultPairs[0].left);
  });

  it('returns a single section for one page', () => {
    const html = renderMultipleVersionsHtml([alphabet]);
    expect((html.match(/<section/g) || []).length).toBe(1);
  });

  it('adds the selected blank header fields to every page', () => {
    const html = renderMultipleVersionsHtml([alphabet, match], 'Practice', {
      name: true,
      date: true,
      className: true,
    });
    const sections = html.match(/<section[\s\S]*?<\/section>/g) ?? [];
    expect(sections).toHaveLength(2);
    for (const section of sections) {
      expect(section).toContain('class="worksheet-header"');
      expect(section).toContain('Name:');
      expect(section).toContain('Date:');
      expect(section).toContain('Class:');
      expect(section.match(/class="worksheet-header-line"/g)).toHaveLength(3);
    }
  });

  it('omits disabled fields and leaves the original layout intact for empty settings', () => {
    const original = renderMultipleVersionsHtml([alphabet]);
    const noHeader = renderMultipleVersionsHtml([alphabet], undefined, { name: false });
    expect(noHeader).toBe(original);
    expect(original).not.toContain('worksheet-header');

    const nameOnly = renderMultipleVersionsHtml([alphabet], undefined, { name: true });
    expect(nameOnly).toContain('Name:');
    expect(nameOnly).not.toContain('Date:');
    expect(nameOnly).not.toContain('Class:');
  });
});
