// story: e02s02
import { fillInTheBlankTemplate } from '../../templates/fill-in-the-blank';
import { renderFillInTheBlank } from '../render-fill-in-the-blank';

describe('renderFillInTheBlank', () => {
  it('renders a standalone document for an empty worksheet', () => {
    const html = renderFillInTheBlank({ ...fillInTheBlankTemplate, defaultItems: [] });
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).not.toContain('class="prompt"');
  });

  it('renders each blank and leaves the answer out of the worksheet', () => {
    const html = renderFillInTheBlank({
      ...fillInTheBlankTemplate,
      defaultItems: [{ prompt: 'A ___ has ___ wheels.', answer: 'bicycle, two' }],
    });
    expect(html.match(/class="writing-blank"/g)).toHaveLength(2);
    expect(html).not.toContain('___');
    expect(html).not.toContain('bicycle, two');
  });

  it('keeps a long prompt without blanks as plain text', () => {
    const prompt = 'Read this sentence and say it aloud. '.repeat(20) + '<keep reading>';
    const html = renderFillInTheBlank({
      ...fillInTheBlankTemplate,
      defaultItems: [{ prompt, answer: '' }],
    });
    expect(html).toContain(prompt.replace('<keep reading>', '&lt;keep reading&gt;'));
    expect(html).not.toContain('class="writing-blank"');
  });

  it('includes the requested copies of an optional tracing word', () => {
    const html = renderFillInTheBlank({
      ...fillInTheBlankTemplate,
      wordTracing: [{ word: 'bird', traceCount: 2 }],
    });
    expect(html).toContain('<strong>bird</strong>');
    expect(html.match(/<span class="trace">bird<\/span>/g)).toHaveLength(2);
  });
});
