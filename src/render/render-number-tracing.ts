// story: e02s01
import type { DigitEntry, NumberTracingTemplate } from '../templates/number-tracing';

function escapeText(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function renderDigitRow({ character, traceCount }: DigitEntry): string {
  const digit = escapeText(character);
  const traces = `<span class="trace">${digit}</span>`.repeat(traceCount);
  return `<div class="trace-line"><span class="digit">${digit}</span>${traces}</div>`;
}

export function renderNumberTracingWorksheet(template: NumberTracingTemplate): string {
  const title = escapeText(template.name);
  const rows = template.defaultDigits.map(renderDigitRow).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${title}</title>
    <style>
      body { font-family: sans-serif; font-size: ${template.defaultFontSize}px; padding: 24px; }
      h1 { font-size: 1.5em; margin: 0 0 24px; }
      .trace-line {
        display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.25em;
        min-height: ${template.lineSpacing}px; break-inside: avoid;
      }
      .digit { font-weight: bold; width: 1.5em; }
      .trace { color: #777; border-bottom: 2px solid #999; min-width: 1.5em; text-align: center; }
    </style>
  </head>
  <body>
    <h1>${title}</h1>
    ${rows}
  </body>
</html>`;
}
