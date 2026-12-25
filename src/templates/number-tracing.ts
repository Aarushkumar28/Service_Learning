// story: e02s01
export interface DigitEntry {
  character: string;
  traceCount: number;
}

export interface NumberTracingTemplate {
  id: string;
  name: string;
  defaultDigits: DigitEntry[];
  defaultFontSize: number;
  lineSpacing: number;
}

const DEFAULT_DIGITS = '0123456789';
const DEFAULT_TRACE_COUNT = 3;

export function createNumberTracingTemplate(
  digits: string,
  traceCount: number = DEFAULT_TRACE_COUNT,
): NumberTracingTemplate {
  if (/[^0-9]/.test(digits)) {
    throw new TypeError(`Invalid digits ${JSON.stringify(digits)}. Use only digits 0–9.`);
  }
  if (!Number.isSafeInteger(traceCount) || traceCount < 0) {
    throw new RangeError(`Invalid trace count ${traceCount}. Use a non-negative safe integer.`);
  }

  return {
    id: 'number-tracing',
    name: 'Number Tracing',
    defaultDigits: Array.from(digits, (character) => ({ character, traceCount })),
    defaultFontSize: 32,
    lineSpacing: 64,
  };
}

export const numberTracingTemplate: NumberTracingTemplate = createNumberTracingTemplate(DEFAULT_DIGITS);
