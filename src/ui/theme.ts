// story: e02s06
export interface Palette {
  background: string;
  surface: string;
  ink: string;
  inkSecondary: string;
  border: string;
  divider: string;
  accent: string;
  onAccent: string;
  danger: string;
}

// Hex equivalents of the light theme tokens in src/styles/theme.css (60-30-10 palette).
// The app is locked to light mode; used for screen chrome alongside beUI Native components.
const LIGHT: Palette = {
  background: '#ffffff',
  surface: '#e5e5e5',
  ink: '#14213d',
  inkSecondary: '#5c5f69',
  border: '#777981',
  divider: '#e1e1e2',
  accent: '#fca311',
  onAccent: '#000000',
  danger: '#b91c1c',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { control: 10, card: 16 } as const;

export const typeScale = {
  title: 28,
  section: 13,
  label: 15,
  body: 17,
  caption: 13,
} as const;

export function useTheme(): { colors: Palette; isDark: boolean } {
  return { colors: LIGHT, isDark: false };
}
