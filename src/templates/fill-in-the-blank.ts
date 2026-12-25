// story: e02s02
export interface FillInTheBlankItem {
  prompt: string;
  answer: string;
}

export interface WordTraceItem {
  word: string;
  traceCount: number;
}

export interface FillInTheBlankTemplate {
  id: string;
  name: string;
  defaultItems: FillInTheBlankItem[];
  defaultFontSize: number;
  wordTracing?: WordTraceItem[];
}

export const fillInTheBlankTemplate: FillInTheBlankTemplate = {
  id: 'fill-in-the-blank',
  name: 'Fill in the Blanks',
  defaultItems: [
    { prompt: 'The cat ___ the ball.', answer: 'chased' },
    { prompt: 'We use a ___ to write.', answer: 'pencil' },
  ],
  defaultFontSize: 24,
};
