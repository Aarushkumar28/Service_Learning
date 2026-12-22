// story: e02s06
// Mirrors src/styles/theme.css so the CSS tokens and TS palette cannot drift.
export const themeTokens = {
  light: {
    '--color-background': '#ffffff',
    '--color-surface': '#e5e5e5',
    '--color-foreground': '#14213d',
    '--color-muted': '#5c5f69',
    '--color-border': '#e1e1e2',
    '--color-border-strong': '#ccccce',
    '--color-primary': '#fca311',
    '--color-on-primary': '#000000',
    '--color-destructive': '#b91c1c',
    '--color-success': '#166534',
    '--color-warning': '#92400e',
    '--color-field-border': '#777981',
  },
  dark: {
    '--color-background': '#14213d',
    '--color-surface': '#000000',
    '--color-foreground': '#ffffff',
    '--color-muted': '#e5e5e5',
    '--color-border': '#3d4252',
    '--color-border-strong': '#535662',
    '--color-primary': '#fca311',
    '--color-on-primary': '#000000',
    '--color-destructive': '#f87171',
    '--color-success': '#34d399',
    '--color-warning': '#fbbf24',
    '--color-field-border': '#70727a',
  },
} as const;

export type ThemeMode = keyof typeof themeTokens;
export type ThemeTokenName = keyof (typeof themeTokens)['light'];
