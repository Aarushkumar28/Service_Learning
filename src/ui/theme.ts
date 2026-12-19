// story: e02s06
import { useColorScheme } from 'react-native';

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

const LIGHT: Palette = {
  background: '#F6F3EE',
  surface: '#FFFFFF',
  ink: '#1D1B16',
  inkSecondary: '#5C574E',
  border: '#78787D',
  divider: '#E5E0D8',
  accent: '#1F6F5C',
  onAccent: '#FFFFFF',
  danger: '#B3261E',
};

const DARK: Palette = {
  background: '#121110',
  surface: '#1E1C19',
  ink: '#F5F2EC',
  inkSecondary: '#B8B2A7',
  border: '#8E8E93',
  divider: '#2E2B27',
  accent: '#7FD0B8',
  onAccent: '#0E211B',
  danger: '#F2B8B5',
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
  const isDark = useColorScheme() === 'dark';
  return { colors: isDark ? DARK : LIGHT, isDark };
}
