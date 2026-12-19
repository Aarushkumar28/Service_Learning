// story: e02s06
import React from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { PressableScale } from './pressable-scale';
import { radius, spacing, typeScale, useTheme } from './theme';

export type AppButtonVariant = 'primary' | 'secondary';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  accessibilityLabel: string;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
}

export function AppButton({
  title,
  onPress,
  accessibilityLabel,
  variant = 'secondary',
  loading = false,
  disabled = false,
}: AppButtonProps): React.JSX.Element {
  const { colors } = useTheme();
  const isPrimary = variant === 'primary';
  const isDisabled = disabled || loading;
  const contentColor = isPrimary ? colors.onAccent : colors.accent;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.base,
        {
          backgroundColor: isPrimary ? colors.accent : colors.surface,
          borderColor: isPrimary ? colors.accent : colors.border,
        },
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? <ActivityIndicator color={contentColor} /> : null}
      <Text style={[styles.label, { color: contentColor }]}>{title}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radius.control,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontSize: typeScale.body,
    fontWeight: '600',
  },
});
