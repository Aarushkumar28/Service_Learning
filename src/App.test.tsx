// story: e01s01
import React from 'react';
import { act, create, ReactTestInstance, ReactTestRenderer } from 'react-test-renderer';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  TextInput: 'TextInput',
  Pressable: 'Pressable',
  ScrollView: 'ScrollView',
  ActivityIndicator: 'ActivityIndicator',
  Alert: { alert: jest.fn() },
  Platform: {
    OS: 'ios',
    select: (options: Record<string, unknown>) => options.ios ?? options.default,
  },
  StyleSheet: { create: (obj: object) => obj },
  useWindowDimensions: () => ({ width: 390, height: 844 }),
  useColorScheme: () => 'light',
  AccessibilityInfo: {
    isReduceMotionEnabled: async () => false,
    addEventListener: () => ({ remove: () => undefined }),
    announceForAccessibility: jest.fn(),
  },
  Animated: {
    View: 'AnimatedView',
    Value: class {
      value: number;
      constructor(value: number) {
        this.value = value;
      }
      setValue(value: number) {
        this.value = value;
      }
    },
    timing: () => ({
      start: (callback?: (result: { finished: boolean }) => void) => callback?.({ finished: true }),
    }),
  },
  Easing: { out: (easing: unknown) => easing, cubic: () => 0 },
}));

jest.mock('react-native-reanimated', () => {
  const invokeFinished = (callback: unknown) => {
    if (typeof callback === 'function') callback(true);
  };
  return {
    __esModule: true,
    default: {
      View: 'AnimatedView',
      Text: 'AnimatedText',
      createAnimatedComponent: (component: unknown) => component,
    },
    useSharedValue: (initial: unknown) => ({ value: initial }),
    useAnimatedStyle: () => ({}),
    withSpring: (to: unknown, _config?: unknown, callback?: unknown) => {
      invokeFinished(callback);
      return to;
    },
    withTiming: (to: unknown, _config?: unknown, callback?: unknown) => {
      invokeFinished(callback);
      return to;
    },
    withSequence: (...values: unknown[]) => values[values.length - 1],
    withRepeat: (value: unknown) => value,
    withDelay: (_delay: number, value: unknown) => value,
    cancelAnimation: () => undefined,
    interpolate: (_value: number, _input: number[], output: number[]) => output[0],
    interpolateColor: (_value: number, _input: number[], output: unknown[]) => output[0],
    useReducedMotion: () => false,
    ReduceMotion: { System: 'system', Never: 'never', Always: 'always' },
    Easing: {
      linear: (value: number) => value,
      ease: (value: number) => value,
      quad: (value: number) => value,
      cubic: (value: number) => value,
      bezier: () => (value: number) => value,
      out: (fn: (value: number) => number) => fn,
      in: (fn: (value: number) => number) => fn,
      inOut: (fn: (value: number) => number) => fn,
    },
  };
});
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn: (...args: unknown[]) => unknown, ...args: unknown[]) => fn(...args),
}));
jest.mock('uniwind', () => ({
  useResolveClassNames: () => ({
    color: '#000000',
    backgroundColor: '#000000',
    borderColor: '#000000',
    borderTopColor: '#000000',
  }),
  useUniwind: () => ({ theme: 'light' }),
  Uniwind: { setTheme: jest.fn() },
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

jest.mock('react-native-screens', () => ({ FullWindowOverlay: 'FullWindowOverlay' }));
jest.mock('react-native-webview', () => ({ WebView: 'WebView' }));
jest.mock('@expo/dom-webview', () => ({ DomWebView: 'DomWebView' }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: 'SafeAreaProvider',
  SafeAreaView: 'SafeAreaView',
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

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
    (node: ReactTestInstance) =>
      typeof node.type === 'string' && node.props?.accessibilityLabel === label,
  );
}

function press(component: ReactTestInstance) {
  act(() => {
    component.props.onPress({ defaultPrevented: false });
  });
}

async function pressAsync(component: ReactTestInstance) {
  await act(async () => {
    await component.props.onPress({ defaultPrevented: false });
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
    expect(Print.printToFileAsync).toHaveBeenCalledWith(
      expect.objectContaining({ html: previewHtml, base64: true }),
    );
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
    const renderer = renderApp();
    act(() => findByLabel(renderer.root, 'Letters input')[0].props.onChangeText(''));

    press(findByLabel(renderer.root, 'Preview worksheet button')[0]);

    expect(findByLabel(renderer.root, 'Worksheet preview')).toHaveLength(0);
    expect(
      renderer.root.findAll(
        (node) => node.props?.children === 'Add at least one item to preview or generate a PDF.',
      ),
    ).not.toHaveLength(0);
  });

  it('shows a busy state while the PDF generates, then clears it', async () => {
    const Print = require<typeof import('expo-print')>('expo-print');
    let finishPrint!: (value: { uri: string; numberOfPages: number; base64: string }) => void;
    (Print.printToFileAsync as jest.Mock).mockImplementationOnce(
      () => new Promise((resolve) => { finishPrint = resolve; }),
    );
    const renderer = renderApp();

    let pending!: Promise<void>;
    act(() => {
      pending = findByLabel(renderer.root, 'Generate PDF button')[0].props.onPress();
    });
    expect(
      findByLabel(renderer.root, 'Generate PDF button')[0].props.accessibilityState,
    ).toMatchObject({ busy: true });

    await act(async () => {
      finishPrint({ uri: 'file:///tmp/test.pdf', numberOfPages: 1, base64: 'JVBERi0=' });
      await pending;
    });
    expect(
      findByLabel(renderer.root, 'Generate PDF button')[0].props.accessibilityState,
    ).toMatchObject({ busy: false });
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

  it('shows an inline error alert on generation failure and clears it on dismiss', async () => {
    const Print = require<typeof import('expo-print')>('expo-print');
    const { Alert } = require<typeof import('react-native')>('react-native');
    (Print.printToFileAsync as jest.Mock).mockRejectedValueOnce(new Error('Printer exploded'));
    const renderer = renderApp();

    await pressAsync(findByLabel(renderer.root, 'Generate PDF button')[0]);

    const findText = (text: string) =>
      renderer.root.findAll((node) => node.props?.children === text);
    expect(Alert.alert).not.toHaveBeenCalled();
    expect(findText('Generate failed').length).toBeGreaterThan(0);
    expect(findText('Printer exploded').length).toBeGreaterThan(0);

    press(findByLabel(renderer.root, 'Dismiss alert')[0]);
    expect(findText('Generate failed')).toHaveLength(0);
  });

  it('shows an inline alert when sharing is unavailable', async () => {
    const Sharing = require<typeof import('expo-sharing')>('expo-sharing');
    (Sharing.isAvailableAsync as jest.Mock).mockResolvedValueOnce(false);
    const renderer = renderApp();

    await pressAsync(findByLabel(renderer.root, 'Generate PDF button')[0]);
    await pressAsync(findByLabel(renderer.root, 'Share PDF button')[0]);

    const findText = (text: string) =>
      renderer.root.findAll((node) => node.props?.children === text);
    expect(findText('Unavailable').length).toBeGreaterThan(0);
    expect(findText('Sharing is not available on this device.').length).toBeGreaterThan(0);
  });
});
