// story: e02s06
import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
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
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: 'SafeAreaProvider',
  SafeAreaView: 'SafeAreaView',
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('react-native-webview', () => ({ WebView: 'WebView' }));
jest.mock('@expo/dom-webview', () => ({ DomWebView: 'DomWebView' }));

// Bun needs the native mocks registered before the component loads.
declare const require: (id: string) => typeof import('../WorksheetPreviewPanel');
let WorksheetPreviewPanel: typeof import('../WorksheetPreviewPanel').WorksheetPreviewPanel;
const noop = () => undefined;

beforeAll(() => {
  WorksheetPreviewPanel = require('../WorksheetPreviewPanel').WorksheetPreviewPanel;
});

function renderPanel(props: { html?: string; pdfUri?: string | null } = {}): ReactTestRenderer {
  let panel!: ReactTestRenderer;
  act(() => {
    panel = create(
      <WorksheetPreviewPanel
        html={props.html ?? '<p>Worksheet</p>'}
        pdfUri={props.pdfUri ?? null}
        onBackToEditing={noop}
        onGeneratePdf={noop}
        onSharePdf={noop}
      />,
    );
  });
  return panel;
}

function findByLabel(panel: ReactTestRenderer, label: string) {
  return panel.root.findAll((node) => node.props?.accessibilityLabel === label);
}

test('renders the worksheet html in the preview', () => {
  const panel = renderPanel({ html: '<style>p { font-size: 24px }</style><p>A &amp; B</p>' });
  expect(panel.root.findByProps({ accessibilityLabel: 'Worksheet preview' }).props.source).toEqual({
    html: '<style>p { font-size: 24px }</style><p>A &amp; B</p>',
  });
});

test('back button returns to editing', () => {
  let backCalls = 0;
  let panel!: ReactTestRenderer;
  act(() => {
    panel = create(
      <WorksheetPreviewPanel
        html="<p>Worksheet</p>"
        pdfUri={null}
        onBackToEditing={() => { backCalls += 1; }}
        onGeneratePdf={noop}
        onSharePdf={noop}
      />,
    );
  });
  act(() => findByLabel(panel, 'Back to editing button')[0].props.onPress());
  expect(backCalls).toBe(1);
});

test('generate button exports without leaving the preview', () => {
  let generateCalls = 0;
  let panel!: ReactTestRenderer;
  act(() => {
    panel = create(
      <WorksheetPreviewPanel
        html="<p>Worksheet</p>"
        pdfUri={null}
        onBackToEditing={noop}
        onGeneratePdf={() => { generateCalls += 1; }}
        onSharePdf={noop}
      />,
    );
  });
  act(() => findByLabel(panel, 'Generate PDF from preview button')[0].props.onPress());
  expect(generateCalls).toBe(1);
  expect(findByLabel(panel, 'Worksheet preview').length).toBeGreaterThan(0);
});

test('share appears only after a pdf exists and calls the share callback', () => {
  expect(findByLabel(renderPanel(), 'Share PDF from preview button')).toHaveLength(0);

  let shareCalls = 0;
  let panel!: ReactTestRenderer;
  act(() => {
    panel = create(
      <WorksheetPreviewPanel
        html="<p>Worksheet</p>"
        pdfUri="file:///tmp/worksheet.pdf"
        onBackToEditing={noop}
        onGeneratePdf={noop}
        onSharePdf={() => { shareCalls += 1; }}
      />,
    );
  });
  act(() => findByLabel(panel, 'Share PDF from preview button')[0].props.onPress());
  expect(shareCalls).toBe(1);
});

test('renders an inline alert passed from the app and dismisses it', () => {
  let dismissCalls = 0;
  let panel!: ReactTestRenderer;
  act(() => {
    panel = create(
      <WorksheetPreviewPanel
        html="<p>Worksheet</p>"
        pdfUri={null}
        onBackToEditing={noop}
        onGeneratePdf={noop}
        onSharePdf={noop}
        alert={{ title: 'Generate failed', message: 'Printer exploded' }}
        onDismissAlert={() => { dismissCalls += 1; }}
      />,
    );
  });

  const titles = panel.root.findAll((node) => node.props?.children === 'Generate failed');
  expect(titles.length).toBeGreaterThan(0);
  act(() => findByLabel(panel, 'Dismiss alert')[0].props.onPress({ defaultPrevented: false }));
  expect(dismissCalls).toBe(1);
});
