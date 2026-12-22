// story: e02s06
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { themeTokens } from '../theme-tokens';

const themeCss = readFileSync(resolve('src/styles/theme.css'), 'utf8');

function extractBlock(variant: 'light' | 'dark'): string {
  const match = themeCss.match(new RegExp(`@variant ${variant} \\{([\\s\\S]*?)\\}`));
  if (!match) throw new Error(`theme.css is missing the @variant ${variant} block`);
  return match[1];
}

function parseDeclarations(block: string): Record<string, string> {
  const declarations: Record<string, string> = {};
  for (const rawLine of block.split('\n')) {
    const match = rawLine.trim().match(/^(--[a-z0-9-]+):\s*(.+);$/);
    if (match) declarations[match[1]] = match[2];
  }
  return declarations;
}

describe('Teal on Cool theme tokens', () => {
  it('matches theme.css light tokens', () => {
    expect(parseDeclarations(extractBlock('light'))).toEqual(themeTokens.light);
  });

  it('matches theme.css dark tokens', () => {
    expect(parseDeclarations(extractBlock('dark'))).toEqual(themeTokens.dark);
  });

  it('defines both native monospace font stacks', () => {
    expect(themeCss).toContain('@variant ios');
    expect(themeCss).toContain('--font-mono: Menlo;');
    expect(themeCss).toContain('@variant android');
    expect(themeCss).toContain('--font-mono: monospace;');
  });
});
