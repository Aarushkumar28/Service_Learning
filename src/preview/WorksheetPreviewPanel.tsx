// story: e02s06
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../ui/app-button';
import { radius, spacing, typeScale, useTheme } from '../ui/theme';
import { WorksheetPreview } from './WorksheetPreview';

export interface WorksheetPreviewPanelProps {
  html: string;
  pdfUri: string | null;
  onBackToEditing: () => void;
  onGeneratePdf: () => void;
  onSharePdf: () => void;
  generating?: boolean;
}

export function WorksheetPreviewPanel({
  html,
  pdfUri,
  onBackToEditing,
  onGeneratePdf,
  onSharePdf,
  generating = false,
}: WorksheetPreviewPanelProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to editing button"
          onPress={onBackToEditing}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <Text style={[styles.backLabel, { color: colors.accent }]}>‹ Back to editing</Text>
        </Pressable>
        <Text style={[styles.screenTitle, { color: colors.ink }]}>Preview</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <View
        style={[
          styles.previewFrame,
          { backgroundColor: colors.surface, borderColor: colors.divider },
        ]}
      >
        <WorksheetPreview html={html} />
      </View>

      {pdfUri ? (
        <Text style={[styles.status, { color: colors.inkSecondary }]}>PDF ready to share.</Text>
      ) : null}

      <View style={[styles.bottomBar, { borderTopColor: colors.divider }]}>
        <AppButton
          variant="primary"
          title="Generate PDF"
          accessibilityLabel="Generate PDF from preview button"
          onPress={onGeneratePdf}
          loading={generating}
        />
        {pdfUri ? (
          <AppButton
            variant="secondary"
            title="Share PDF"
            accessibilityLabel="Share PDF from preview button"
            onPress={onSharePdf}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    minHeight: 44,
    justifyContent: 'center',
    minWidth: 120,
  },
  pressed: {
    opacity: 0.6,
  },
  backLabel: {
    fontSize: typeScale.body,
  },
  screenTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: typeScale.label,
    fontWeight: '600',
  },
  topBarSpacer: {
    minWidth: 120,
  },
  previewFrame: {
    flex: 1,
    marginHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  status: {
    fontSize: typeScale.caption,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  bottomBar: {
    borderTopWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
});
