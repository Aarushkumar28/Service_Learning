// story: e01s01
import React from 'react';
import { act, create, ReactTestInstance, ReactTestRenderer } from 'react-test-renderer';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  TextInput: 'TextInput',
  Button: 'Button',
  Pressable: 'Pressable',
  ScrollView: 'ScrollView',
  StyleSheet: { create: (obj: any) => obj },
  Platform: { OS: 'ios' },
  Alert: { alert: jest.fn() },
}));

jest.mock('expo-print', () => ({
  printToFileAsync: jest.fn(async () => ({
    uri: 'file:///tmp/test.pdf',
    numberOfPages: 1,
    base64: 'JVBERi0=',
  })),
}));

jest.mock('expo-file-system/legacy', () => ({
  cacheDirectory: 'file:///scoped-cache/',
  EncodingType: { Base64: 'base64' },
  writeAsStringAsync: jest.fn(async () => undefined),
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => ({})),
}));

jest.mock('react-native-webview', () => ({ WebView: 'WebView' }));
jest.mock('@expo/dom-webview', () => ({ DomWebView: 'DomWebView' }));

// Loaded via require in beforeAll (not top-level await, not static import) so
// this suite runs under both runners: Bun registers jest.mock calls before the
// load, Jest hoists them, and both provide CommonJS require.
declare const require: <T>(id: string) => T;
let App: (typeof import('./App'))['default'];

beforeAll(() => {
  App = require<typeof import('./App')>('./App').default;
});

function renderApp(): ReactTestRenderer {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(<App />);
  });
  return renderer;
}

function findByLabel(root: ReactTestInstance, label: string) {
  return root.findAll(
    (node: ReactTestInstance) => node.props?.accessibilityLabel === label,
  );
}

function press(component: ReactTestInstance) {
  act(() => {
    component.props.onPress();
  });
}

async function pressAsync(component: ReactTestInstance) {
  await act(async () => {
    await component.props.onPress();
  });
}

describe('App', () => {
  it('renders without crashing', () => {
    const renderer = renderApp();
    expect(renderer).toBeTruthy();
  });

  it('renders accessible title and alphabet template by default', () => {
    const root = renderApp().root;
    expect(findByLabel(root, 'App title').length).toBeGreaterThan(0);
    expect(findByLabel(root, 'Letters input').length).toBeGreaterThan(0);
    expect(findByLabel(root, 'Font size input').length).toBeGreaterThan(0);
    expect(findByLabel(root, 'Version count input').length).toBeGreaterThan(0);
    expect(findByLabel(root, 'Generate PDF button').length).toBeGreaterThan(0);
  });

  it('switches to match-the-following template', () => {
    const renderer = renderApp();
    press(findByLabel(renderer.root, 'Template: match')[0]);
    expect(findByLabel(renderer.root, 'Pairs input').length).toBeGreaterThan(0);
    expect(findByLabel(renderer.root, 'Letters input').length).toBe(0);
  });

  it('switches to which-is-bigger template', () => {
    const renderer = renderApp();
    press(findByLabel(renderer.root, 'Template: bigger')[0]);
    expect(findByLabel(renderer.root, 'Comparisons input').length).toBeGreaterThan(0);
  });

  it('shares the generated PDF with an application/pdf share intent', async () => {
    const Sharing = require<typeof import('expo-sharing')>('expo-sharing');
    const { Alert } = require<typeof import('react-native')>('react-native');
    const renderer = renderApp();

    await pressAsync(findByLabel(renderer.root, 'Generate PDF button')[0]);
    await pressAsync(findByLabel(renderer.root, 'Share PDF button')[0]);

    expect(Sharing.shareAsync).toHaveBeenCalledWith(
      expect.stringMatching(/^file:\/\/\/scoped-cache\/worksheet-\d+\.pdf$/),
      {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
        dialogTitle: 'Share worksheet PDF',
      },
    );
    expect(Alert.alert).not.toHaveBeenCalled();
  });

  it('previews the exact html it exports to PDF', async () => {
    const Print = require<typeof import('expo-print')>('expo-print');
    (Print.printToFileAsync as jest.Mock).mockClear();
    const renderer = renderApp();

    press(findByLabel(renderer.root, 'Preview worksheet button')[0]);
    const previewHtml = findByLabel(renderer.root, 'Worksheet preview')[0].props.source.html;
    expect(previewHtml).toContain('<!DOCTYPE html>');

    await pressAsync(findByLabel(renderer.root, 'Generate PDF from preview button')[0]);
    expect(Print.printToFileAsync).toHaveBeenCalledWith({ html: previewHtml, base64: true });
  });

  it('returns to the form from the preview with inputs intact', () => {
    const renderer = renderApp();
    const lettersInput = findByLabel(renderer.root, 'Letters input')[0];
    act(() => lettersInput.props.onChangeText('XYZ'));

    press(findByLabel(renderer.root, 'Preview worksheet button')[0]);
    press(findByLabel(renderer.root, 'Back to editing button')[0]);

    expect(findByLabel(renderer.root, 'Worksheet preview')).toHaveLength(0);
    expect(findByLabel(renderer.root, 'Letters input')[0].props.value).toBe('XYZ');
  });

  it('does not open the preview when there is no content', () => {
    const { Alert } = require<typeof import('react-native')>('react-native');
    (Alert.alert as jest.Mock).mockClear();
    const renderer = renderApp();
    act(() => findByLabel(renderer.root, 'Letters input')[0].props.onChangeText(''));

    press(findByLabel(renderer.root, 'Preview worksheet button')[0]);

    expect(Alert.alert).toHaveBeenCalledWith('Missing content', 'Add at least one item before generating.');
    expect(findByLabel(renderer.root, 'Worksheet preview')).toHaveLength(0);
  });

  it('shares the exported PDF from the preview', async () => {
    const Sharing = require<typeof import('expo-sharing')>('expo-sharing');
    (Sharing.shareAsync as jest.Mock).mockClear();
    const renderer = renderApp();

    press(findByLabel(renderer.root, 'Preview worksheet button')[0]);
    await pressAsync(findByLabel(renderer.root, 'Generate PDF from preview button')[0]);
    await pressAsync(findByLabel(renderer.root, 'Share PDF from preview button')[0]);

    expect(Sharing.shareAsync).toHaveBeenCalledWith(
      expect.stringMatching(/^file:\/\/\/scoped-cache\/worksheet-\d+\.pdf$/),
      expect.objectContaining({ mimeType: 'application/pdf' }),
    );
  });
});
