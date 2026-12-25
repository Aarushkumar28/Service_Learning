// story: e02s02
import { fillInTheBlankTemplate, type FillInTheBlankTemplate } from '../fill-in-the-blank';

it('ships printable default prompts with a blank and an answer', () => {
  expect(fillInTheBlankTemplate.id).toBe('fill-in-the-blank');
  expect(fillInTheBlankTemplate.defaultFontSize).toBeGreaterThan(0);
  expect(fillInTheBlankTemplate.defaultItems.length).toBeGreaterThan(0);
  for (const { prompt, answer } of fillInTheBlankTemplate.defaultItems) {
    expect(prompt).toContain('___');
    expect(answer.length).toBeGreaterThan(0);
  }
});

it('supports a custom prompt and an optional word-tracing row', () => {
  const custom: FillInTheBlankTemplate = {
    ...fillInTheBlankTemplate,
    defaultItems: [{ prompt: 'A ___ bird', answer: 'blue' }],
    wordTracing: [{ word: 'bird', traceCount: 2 }],
  };
  expect(custom.defaultItems).toHaveLength(1);
  expect(custom.wordTracing?.[0]).toEqual({ word: 'bird', traceCount: 2 });
});
