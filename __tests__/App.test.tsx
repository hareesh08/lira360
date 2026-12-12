import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../src/app/App';

jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    Easing: {
      cubic: (v: number) => v,
      sin: (v: number) => v,
      in: (fn: (v: number) => number) => fn,
      out: (fn: (v: number) => number) => fn,
      inOut: (fn: (v: number) => number) => fn,
    },
    FadeInUp: { delay: () => ({ duration: () => ({}) }) },
    FadeInDown: { delay: () => ({ duration: () => ({}) }) },
    cancelAnimation: jest.fn(),
    useSharedValue: (initial: number) => ({ value: initial }),
    useAnimatedStyle: (fn: () => Record<string, unknown>) => fn(),
    withRepeat: (anim: unknown) => anim,
    withSequence: (...anims: unknown[]) => anims[0],
    withSpring: (val: number) => val,
    withTiming: (val: number) => val,
  };
});

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  const insets = { top: 0, bottom: 0, left: 0, right: 0 };
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, null, children),
    SafeAreaView: ({ children }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, null, children),
    useSafeAreaInsets: () => insets,
  };
});

describe('Lira360 first-run flow', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows onboarding once, then the dashboard', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer | undefined;

    await act(async () => {
      tree = ReactTestRenderer.create(<App />);
      await Promise.resolve();
    });

    if (!tree) {
      throw new Error('App renderer did not mount');
    }

    expect(tree.root.findAllByProps({ testID: 'welcome-screen' }).length).toBeGreaterThan(0);

    await act(async () => {
      await jest.advanceTimersByTimeAsync(2200);
    });

    expect(tree.root.findAllByProps({ testID: 'onboarding-screen' }).length).toBeGreaterThan(0);
    expect(tree.root.findAllByProps({ testID: 'dashboard-screen' })).toHaveLength(0);

    const input = tree.root.findAllByProps({ testID: 'onboarding-name-input' })[0];
    await act(async () => {
      input.props.onChangeText('Maya');
    });

    const continueButton = tree.root.findAllByProps({ testID: 'onboarding-name-continue' })[0];
    await act(async () => {
      continueButton.props.onPress();
      await jest.advanceTimersByTimeAsync(600);
    });

    const ageInput = tree.root.findAllByProps({ testID: 'onboarding-age-input' })[0];
    await act(async () => {
      ageInput.props.onChangeText('28');
    });

    const ageContinue = tree.root.findAllByProps({ testID: 'onboarding-age-continue' })[0];
    await act(async () => {
      ageContinue.props.onPress();
      await jest.advanceTimersByTimeAsync(600);
    });

    const finishButton = tree.root.findAllByProps({ testID: 'onboarding-finish' })[0];
    await act(async () => {
      finishButton.props.onPress();
      await jest.advanceTimersByTimeAsync(100);
    });

    expect(tree.root.findAllByProps({ testID: 'dashboard-screen' }).length).toBeGreaterThan(0);

    await act(async () => {
      tree?.unmount();
    });
  });
});
