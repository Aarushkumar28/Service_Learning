// story: e02s01
import { renderNumberTracingWorksheet } from '../render-number-tracing';
import { createNumberTracingTemplate } from '../../templates/number-tracing';

describe('renderNumberTracingWorksheet', () => {
  it('returns a standalone worksheet with no tracing rows for empty input', () => {
    const html = renderNumberTracingWorksheet(createNumberTracingTemplate(''));

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('<title>Number Tracing</title>');
    expect(html).toContain('<h1>Number Tracing</h1>');
    expect(html).not.toContain('class="trace-line"');
  });

  it('renders a large model digit and the requested number of traceable digits', () => {
    const template = { ...createNumberTracingTemplate('4', 2), defaultFontSize: 48 };
    const html = renderNumberTracingWorksheet(template);

    expect(html).toContain('font-size: 48px');
    expect(html.match(/<span class="digit">4<\/span>/g)).toHaveLength(1);
    expect(html.match(/<span class="trace">4<\/span>/g)).toHaveLength(2);
  });

  it('keeps duplicate rows in order and honors each row’s trace count', () => {
    const template = createNumberTracingTemplate('007', 2);
    template.defaultDigits[0].traceCount = 1;
    template.defaultDigits[2].traceCount = 0;

    const html = renderNumberTracingWorksheet(template);
    const rows = [...html.matchAll(/<div class="trace-line">([\s\S]*?)<\/div>/g)].map(
      ([, row]) => row,
    );

    expect(rows.map((row) => row.match(/class="digit">([0-9])</)?.[1])).toEqual(['0', '0', '7']);
    expect(rows.map((row) => [...row.matchAll(/class="trace">/g)].length)).toEqual([1, 2, 0]);
  });
});
