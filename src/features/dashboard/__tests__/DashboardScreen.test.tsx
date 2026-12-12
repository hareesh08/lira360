import React from 'react';
import { ScrollView } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../../../app/theme/ThemeProvider';
import { DashboardScreen } from '../DashboardScreen';

/** Pixel-8-like cutout: tall status bar, side cutout in landscape, gesture bar. */
const mockInsets = { top: 47, bottom: 24, left: 6, right: 6 };

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => mockInsets,
}));

/** Composite and host instances both appear in the tree; keep host views only. */
function isHostView(node: ReactTestRenderer.ReactTestInstance): boolean {
  return String(node.type) === 'View';
}

describe('DashboardScreen edge-to-edge', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  async function render() {
    let tree: ReactTestRenderer.ReactTestRenderer | undefined;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ThemeProvider>
          <DashboardScreen name="Maya" />
        </ThemeProvider>,
      );
    });
    if (!tree) {
      throw new Error('Dashboard did not mount');
    }
    return tree;
  }

  it('keeps content clear of the notch, cutout and gesture bar', async () => {
    const tree = await render();
    const scroll = tree.root.findByType(ScrollView);

    expect(scroll.props.contentContainerStyle).toMatchObject({
      paddingTop: mockInsets.top + 12,
      paddingLeft: mockInsets.left + 20,
      paddingRight: mockInsets.right + 20,
      paddingBottom: mockInsets.bottom + 110,
    });
    expect(scroll.props.contentContainerStyle.paddingHorizontal).toBeUndefined();
  });

  it('covers the status bar so scrolled content never hits the cutout', async () => {
    const tree = await render();
    const scrims = tree.root.findAll(
      node =>
        isHostView(node) &&
        node.props?.pointerEvents === 'none' &&
        node.props?.style?.height === mockInsets.top &&
        typeof node.props?.style?.backgroundColor === 'string',
    );

    expect(scrims).toHaveLength(1);
    expect(scrims[0].props.style).toMatchObject({
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: mockInsets.top,
    });
  });

  it('offsets the floating tab bar by the safe-area insets', async () => {
    const tree = await render();
    const bars = tree.root.findAll(
      node =>
        isHostView(node) &&
        node.props?.style?.position === 'absolute' &&
        node.props?.style?.height === 60 &&
        typeof node.props?.style?.left === 'number',
    );

    expect(bars).toHaveLength(1);
    expect(bars[0].props.style).toMatchObject({
      left: 20 + mockInsets.left,
      right: 20 + mockInsets.right,
      bottom: 12 + mockInsets.bottom,
    });
  });
});
