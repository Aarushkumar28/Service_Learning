// story: e02s06
import React from 'react';
import { StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { radius, spacing, typeScale, useTheme } from './theme';

export interface FieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  accessibilityLabel: string;
  hint?: string;
  error?: string | null;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'characters' | 'words';
}

export function Field({
  label,
  value,
  onChangeText,
  accessibilityLabel,
  hint,
  error,
  multiline = false,
  keyboardType,
  autoCapitalize,
}: FieldProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.ink }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          multiline && styles.multiline,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.border,
            color: colors.ink,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        accessibilityLabel={accessibilityLabel}
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
      {error ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.support, { color: colors.danger }]}
        >
          {error}
        </Text>
      ) : hint ? (
        <Text style={[styles.support, { color: colors.inkSecondary }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typeScale.label,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: radius.control,
    paddingHorizontal: spacing.sm + spacing.xs,
    paddingVertical: spacing.sm + spacing.xs,
    fontSize: typeScale.body,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  support: {
    fontSize: typeScale.caption,
    marginTop: spacing.xs,
  },
});
