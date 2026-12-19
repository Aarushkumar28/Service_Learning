// story: e02s06
import React from 'react';
import { Button, StyleSheet, View } from 'react-native';
import { WorksheetPreview } from './WorksheetPreview';

export interface WorksheetPreviewPanelProps {
  html: string;
  pdfUri: string | null;
  onBackToEditing: () => void;
  onGeneratePdf: () => void;
  onSharePdf: () => void;
}

export function WorksheetPreviewPanel({
  html,
  pdfUri,
  onBackToEditing,
  onGeneratePdf,
  onSharePdf,
}: WorksheetPreviewPanelProps): React.JSX.Element {
  return (
    <View style={styles.container} accessibilityLabel="Worksheet preview panel">
      <View style={styles.actions}>
        <Button
          title="Back to editing"
          onPress={onBackToEditing}
          accessibilityLabel="Back to editing button"
        />
        <Button
          title="Generate PDF"
          onPress={onGeneratePdf}
          accessibilityLabel="Generate PDF from preview button"
        />
        {pdfUri ? (
          <Button
            title="Share PDF"
            onPress={onSharePdf}
            accessibilityLabel="Share PDF from preview button"
          />
        ) : null}
      </View>
      <View style={styles.preview}>
        <WorksheetPreview html={html} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  preview: {
    flex: 1,
  },
});
