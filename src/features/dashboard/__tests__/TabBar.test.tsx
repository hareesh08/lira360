import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../../../app/theme/ThemeProvider';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';
import { TabBar } from '../components/TabBar';

describe('TabBar', () => {
  async function renderTabBar(active = 0, onChange = jest.fn()) {
    let tree: ReactTestRenderer.ReactTestRenderer | undefined;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ThemeProvider>
          <TabBar active={active} onChange={onChange} bottom={24} left={0} right={0} />
        </ThemeProvider>,
      );
    });
    return { tree: tree!, onChange };
  }

  it('renders 4 icon-only tabs with Home, Spaces, Goals, and Me accessibility labels', async () => {
    const { tree } = await renderTabBar(0);
    const tabs = tree.root.findAllByType(AnimatedPressable);

    expect(tabs.map((tab) => tab.props.accessibilityLabel)).toEqual([
      'Home',
      'Spaces',
      'Goals',
      'Me',
    ]);
    expect(tabs[0].props.accessibilityState).toEqual({ selected: true });
    expect(tabs[1].props.accessibilityState).toEqual({ selected: false });
    expect(tree.root.findAllByType(Text)).toHaveLength(0);
  });

  it('calls onChange with the pressed tab index', async () => {
    const { tree, onChange } = await renderTabBar(0);
    const tabs = tree.root.findAllByType(AnimatedPressable);

    await act(async () => {
      tabs[2].props.onPress();
    });

    expect(onChange).toHaveBeenCalledWith(2);
  });
});
