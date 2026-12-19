// story: e02s06
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { TemplateId } from '../templates/build-template';
import { radius, spacing, typeScale, useTheme } from './theme';

export interface TemplateOption {
  id: TemplateId;
  label: string;
}

export interface TemplatePickerProps {
  options: TemplateOption[];
  selected: TemplateId;
  onSelect: (id: TemplateId) => void;
}

export function TemplatePicker({
  options,
  selected,
  onSelect,
}: TemplatePickerProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      {options.map((option) => {
        const isSelected = option.id === selected;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            accessibilityLabel={`Template: ${option.id}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(option.id)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: isSelected ? colors.accent : colors.surface,
                borderColor: isSelected ? colors.accent : colors.border,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: isSelected ? colors.onAccent : colors.ink },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    fontSize: typeScale.body,
    fontWeight: '500',
  },
});
