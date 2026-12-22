// story: e02s06
import React from 'react';
import { Text, View, type KeyboardTypeOptions } from 'react-native';
import { Input } from '../components/input';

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
  return (
    <View>
      <Input
        label={label}
        value={value}
        onChangeText={onChangeText}
        accessibilityLabel={accessibilityLabel}
        error={error ?? undefined}
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
      {!error && hint ? (
        <Text className="mt-1 px-1 text-xs text-muted">{hint}</Text>
      ) : null}
    </View>
  );
}
