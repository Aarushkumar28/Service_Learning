// story: e02s01
import { createNumberTracingTemplate, numberTracingTemplate } from '../number-tracing';

describe('number tracing template', () => {
  it('defaults to the digits zero through nine with three traces each', () => {
    expect(numberTracingTemplate.id).toBe('number-tracing');
    expect(numberTracingTemplate.defaultDigits.map(({ character }) => character).join('')).toBe(
      '0123456789',
    );
    expect(numberTracingTemplate.defaultDigits.map(({ traceCount }) => traceCount)).toEqual(
      Array(10).fill(3),
    );
  });

  it('accepts an empty digit string', () => {
    expect(createNumberTracingTemplate('').defaultDigits).toEqual([]);
  });

  it('accepts a single digit with a custom trace count', () => {
    expect(createNumberTracingTemplate('4', 2).defaultDigits).toEqual([
      { character: '4', traceCount: 2 },
    ]);
  });

  it('preserves duplicate digits and leading zeros in order', () => {
    expect(createNumberTracingTemplate('007', 1).defaultDigits).toEqual([
      { character: '0', traceCount: 1 },
      { character: '0', traceCount: 1 },
      { character: '7', traceCount: 1 },
    ]);
  });

  it('rejects non-digit input and invalid trace counts', () => {
    expect(() => createNumberTracingTemplate('1A')).toThrow(TypeError);
    for (const count of [-1, 1.5, Infinity]) {
      expect(() => createNumberTracingTemplate('1', count)).toThrow(RangeError);
    }
  });
});
