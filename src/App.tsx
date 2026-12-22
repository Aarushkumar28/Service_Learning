// story: e01s01
import '../global.css';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Uniwind } from 'uniwind';
import * as Sharing from 'expo-sharing';
import { alphabetWritingPracticeTemplate } from './templates/alphabet-writing-practice';
import { matchTheFollowingTemplate } from './templates/match-the-following';
import { whichIsBiggerTemplate } from './templates/which-is-bigger';
import { buildTemplate, templateHasContent, type TemplateId } from './templates/build-template';
import { generateMultipleVersions } from './render/generate-multiple-versions';
import { renderMultipleVersionsHtml } from './render/render-multiple';
import { exportWorksheetPdf } from './pdf/export-worksheet-pdf';
import { WorksheetPreviewPanel } from './preview/WorksheetPreviewPanel';
import { ConfettiHost, confetti } from './components/confetti';
import { AppButton } from './ui/app-button';
import { Field } from './ui/field';
import { InlineAlert, type InlineAlertMessage } from './ui/inline-alert';
import { Section } from './ui/section';
import { TemplatePicker, type TemplateOption } from './ui/template-picker';
import { spacing, typeScale, useTheme } from './ui/theme';

// App ships in light mode only (prussian blue / orange 60-30-10 light palette).
Uniwind.setTheme('light');

const TEMPLATE_OPTIONS: TemplateOption[] = [
  { id: 'alphabet', label: 'Alphabet writing' },
  { id: 'match', label: 'Match the following' },
  { id: 'bigger', label: 'Which is bigger' },
];

const DEFAULT_LETTERS = alphabetWritingPracticeTemplate.defaultLetters
  .map((entry) => entry.character)
  .join('');

const DEFAULT_PAIRS = matchTheFollowingTemplate.defaultPairs
  .map((pair) => `${pair.left}=${pair.right}`)
  .join('\n');

const DEFAULT_COMPARISONS = whichIsBiggerTemplate.defaultComparisons
  .map((comparison) => `${comparison.valueA}|${comparison.valueB}`)
  .join('\n');

const MIN_VERSIONS = 1;
const MAX_VERSIONS = 20;
const CONTENT_ERROR = 'Add at least one item to preview or generate a PDF.';

export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <WorksheetApp />
      <ConfettiHost />
    </SafeAreaProvider>
  );
}

function WorksheetApp(): React.JSX.Element {
  const { colors } = useTheme();
  const [templateId, setTemplateId] = useState<TemplateId>('alphabet');
  const [letters, setLetters] = useState(DEFAULT_LETTERS);
  const [pairs, setPairs] = useState(DEFAULT_PAIRS);
  const [comparisons, setComparisons] = useState(DEFAULT_COMPARISONS);
  const [fontSize, setFontSize] = useState(alphabetWritingPracticeTemplate.defaultFontSize);
  const [versions, setVersions] = useState(1);
  const [uri, setUri] = useState<string | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [showContentError, setShowContentError] = useState(false);
  const [inlineAlert, setInlineAlert] = useState<InlineAlertMessage | null>(null);

  const template = buildTemplate({ templateId, letters, pairs, comparisons, fontSize });
  const contentError = showContentError && !templateHasContent(template) ? CONTENT_ERROR : null;

  const buildWorksheetHtml = (): string | null => {
    if (!templateHasContent(template)) {
      setShowContentError(true);
      return null;
    }
    const safeVersions = Math.max(MIN_VERSIONS, Math.min(MAX_VERSIONS, Math.floor(versions) || 1));
    return renderMultipleVersionsHtml(generateMultipleVersions(template, safeVersions), 'Worksheet');
  };

  const handlePreview = () => {
    const html = buildWorksheetHtml();
    if (html !== null) setPreviewHtml(html);
  };

  const handleGenerate = async () => {
    const html = buildWorksheetHtml();
    if (html === null) return;
    setInlineAlert(null);
    setIsExporting(true);
    try {
      const result = await exportWorksheetPdf(html);
      setUri(result.uri);
      confetti();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setInlineAlert({ title: 'Generate failed', message: message || 'Unknown error' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!uri) return;
    setInlineAlert(null);
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        setInlineAlert({ title: 'Unavailable', message: 'Sharing is not available on this device.' });
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
        dialogTitle: 'Share worksheet PDF',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setInlineAlert({ title: 'Share failed', message: message || 'Unknown error' });
    }
  };

  if (previewHtml !== null) {
    return (
      <WorksheetPreviewPanel
        html={previewHtml}
        pdfUri={uri}
        generating={isExporting}
        onBackToEditing={() => setPreviewHtml(null)}
        onGeneratePdf={handleGenerate}
        onSharePdf={handleShare}
        alert={inlineAlert}
        onDismissAlert={() => setInlineAlert(null)}
      />
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
      >
        <Text accessibilityLabel="App title" style={[styles.title, { color: colors.ink }]}>
          Worksheet App
        </Text>
        <Text style={[styles.subtitle, { color: colors.inkSecondary }]}>
          Pick a template, preview it, then create a printable PDF.
        </Text>

        <Section title="Template">
          <TemplatePicker
            options={TEMPLATE_OPTIONS}
            selected={templateId}
            onSelect={setTemplateId}
          />
        </Section>

        <Section title="Content">
          {templateId === 'alphabet' && (
            <Field
              label="Letters"
              value={letters}
              onChangeText={setLetters}
              accessibilityLabel="Letters input"
              autoCapitalize="characters"
              error={contentError}
            />
          )}
          {templateId === 'match' && (
            <Field
              label="Pairs (left=right, one per line)"
              value={pairs}
              onChangeText={setPairs}
              accessibilityLabel="Pairs input"
              multiline
              error={contentError}
            />
          )}
          {templateId === 'bigger' && (
            <Field
              label="Comparisons (itemA | itemB, one per line)"
              value={comparisons}
              onChangeText={setComparisons}
              accessibilityLabel="Comparisons input"
              multiline
              error={contentError}
            />
          )}
        </Section>

        <Section title="Layout">
          <Field
            label="Font size"
            value={String(fontSize)}
            onChangeText={(text) => setFontSize(parseInt(text, 10) || fontSize)}
            accessibilityLabel="Font size input"
            keyboardType="numeric"
            hint="Larger text is easier for children to read."
          />
        </Section>

        <Section title="Copies">
          <Field
            label="Number of versions"
            value={String(versions)}
            onChangeText={(text) => setVersions(parseInt(text, 10) || MIN_VERSIONS)}
            accessibilityLabel="Version count input"
            keyboardType="numeric"
            hint={`${MIN_VERSIONS}–${MAX_VERSIONS}; extra values are clamped.`}
          />
        </Section>

        <View style={styles.actions}>
          <AppButton
            variant="primary"
            title="Generate PDF"
            accessibilityLabel="Generate PDF button"
            onPress={handleGenerate}
            loading={isExporting}
          />
          <AppButton
            variant="secondary"
            title="Preview"
            accessibilityLabel="Preview worksheet button"
            onPress={handlePreview}
            disabled={isExporting}
          />
          {uri ? (
            <AppButton
              variant="secondary"
              title="Share PDF"
              accessibilityLabel="Share PDF button"
              onPress={handleShare}
            />
          ) : null}
        </View>
        <InlineAlert alert={inlineAlert} onDismiss={() => setInlineAlert(null)} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  title: {
    fontSize: typeScale.title,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: typeScale.body,
    marginTop: spacing.xs,
  },
  actions: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
});
