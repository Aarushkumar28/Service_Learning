// story: e02s06
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnimatedBadge } from '../components/animated-badge';
import { Button } from '../components/button';
import { AppButton } from '../ui/app-button';
import { InlineAlert, type InlineAlertMessage } from '../ui/inline-alert';
import { radius, spacing, typeScale, useTheme } from '../ui/theme';
import { WorksheetPreview } from './WorksheetPreview';

export interface WorksheetPreviewPanelProps {
  html: string;
  pdfUri: string | null;
  onBackToEditing: () => void;
  onGeneratePdf: () => void;
  onSharePdf: () => void;
  generating?: boolean;
  alert?: InlineAlertMessage | null;
  onDismissAlert?: () => void;
}

function ignoreDismiss(): void {
  // Alert is optional on the preview panel.
}

export function WorksheetPreviewPanel({
  html,
  pdfUri,
  onBackToEditing,
  onGeneratePdf,
  onSharePdf,
  generating = false,
  alert = null,
  onDismissAlert = ignoreDismiss,
}: WorksheetPreviewPanelProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <View style={styles.backSlot}>
          <Button
            variant="ghost"
            size="md"
            accessibilityLabel="Back to editing button"
            onPress={onBackToEditing}
          >
            ‹ Back to editing
          </Button>
        </View>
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
        <View style={styles.status}>
          <AnimatedBadge status="success">PDF ready to share.</AnimatedBadge>
        </View>
      ) : null}

      <View style={[styles.bottomBar, { borderTopColor: colors.divider }]}>
        <InlineAlert alert={alert} onDismiss={onDismissAlert} />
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
  backSlot: {
    minWidth: 120,
    justifyContent: 'center',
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
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  bottomBar: {
    borderTopWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
});
