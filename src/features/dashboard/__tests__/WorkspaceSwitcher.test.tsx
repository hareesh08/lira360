import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../../../app/theme/ThemeProvider';
import { WorkspaceSwitcher } from '../components/WorkspaceSwitcher';
import type { Workspace } from '../types';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }),
}));

const WORKSPACES: readonly Workspace[] = [
  { id: 'personal', name: 'Personal', accent: 'lime' },
  { id: 'study', name: 'Study', accent: 'sky' },
];

type Rendered = {
  tree: ReactTestRenderer.ReactTestRenderer;
  onSelect: jest.Mock;
};

/** Pressable passes testID down to its host view, so pick the pressable copy. */
function pressable(
  root: ReactTestRenderer.ReactTestInstance,
  testID: string,
): ReactTestRenderer.ReactTestInstance | undefined {
  return root.findAll(
    node => node.props?.testID === testID && typeof node.props?.onPress === 'function',
  )[0];
}

function menuNodes(tree: ReactTestRenderer.ReactTestRenderer) {
  return tree.root.findAll(node => node.props?.testID === 'workspace-menu');
}

async function render(): Promise<Rendered> {
  const onSelect = jest.fn();
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    tree = ReactTestRenderer.create(
      <ThemeProvider>
        <WorkspaceSwitcher workspaces={WORKSPACES} activeId="personal" onSelect={onSelect} />
      </ThemeProvider>,
    );
  });
  if (!tree) {
    throw new Error('WorkspaceSwitcher did not mount');
  }
  return { tree, onSelect };
}

async function press(
  tree: ReactTestRenderer.ReactTestRenderer,
  testID: string,
): Promise<void> {
  await act(async () => {
    const node = pressable(tree.root, testID);
    if (!node) {
      throw new Error(`No pressable with testID ${testID}`);
    }
    node.props.onPress();
  });
}

describe('WorkspaceSwitcher', () => {
  it('labels the trigger with the active workspace and keeps the menu closed', async () => {
    const { tree } = await render();

    expect(pressable(tree.root, 'workspace-switcher')?.props.accessibilityLabel).toBe(
      'Workspace: Personal. Switch workspace',
    );
    expect(menuNodes(tree)).toHaveLength(0);
  });

  it('opens the menu and reports the workspace the user picks', async () => {
    const { tree, onSelect } = await render();

    await press(tree, 'workspace-switcher');
    expect(menuNodes(tree).length).toBeGreaterThan(0);
    expect(pressable(tree.root, 'workspace-option-personal')?.props.accessibilityState).toEqual({
      selected: true,
    });

    await press(tree, 'workspace-option-study');

    expect(onSelect).toHaveBeenCalledWith('study');
    expect(menuNodes(tree)).toHaveLength(0);
  });

  it('closes without reporting when the active workspace is re-picked', async () => {
    const { tree, onSelect } = await render();

    await press(tree, 'workspace-switcher');
    await press(tree, 'workspace-option-personal');

    expect(onSelect).not.toHaveBeenCalled();
    expect(menuNodes(tree)).toHaveLength(0);
  });
});
