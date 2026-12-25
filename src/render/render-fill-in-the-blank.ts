// story: e02s02
import type { FillInTheBlankTemplate, WordTraceItem } from '../templates/fill-in-the-blank';

const BLANK = '<span class="writing-blank" aria-label="blank"></span>';

function escapeText(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function renderWordRow({ word, traceCount }: WordTraceItem): string {
  const text = escapeText(word);
  const traces = `<span class="trace">${text}</span>`.repeat(traceCount);
  return `<p class="word-row"><strong>${text}</strong>${traces}</p>`;
}

export function renderFillInTheBlank(template: FillInTheBlankTemplate): string {
  const title = escapeText(template.name);
  const prompts = template.defaultItems.map(({ prompt }) =>
    `<p class="prompt">${escapeText(prompt).replaceAll('___', BLANK)}</p>`,
  ).join('\n');
  const words = template.wordTracing?.map(renderWordRow).join('\n') ?? '';
  return `<!DOCTYPE html>
<html lang="en">
  <head><meta charset="utf-8" /><title>${title}</title><style>
    body { font-family: sans-serif; font-size: ${template.defaultFontSize}px; padding: 24px; }
    .prompt, .word-row { overflow-wrap: anywhere; line-height: 1.8; break-inside: avoid; }
    .writing-blank { display: inline-block; width: 5em; max-width: 100%; border-bottom: 2px solid #555; }
    .word-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.5em; }
    .trace { color: #777; border-bottom: 2px solid #999; }
  </style></head>
  <body><h1>${title}</h1>
${prompts}
${words}
  </body>
</html>`;
}
