import React from 'react';
import { TextInput } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { MOCK_DASHBOARD } from '../../dashboard/data/mock';
import { MeScreen } from '../MeScreen';

const mockInsets = { top: 47, bottom: 24, left: 0, right: 0 };

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => mockInsets,
}));

describe('MeScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  async function renderMe(
    onUpdateProfile = jest.fn(),
    onResetProfile = jest.fn(),
    onToggleNotch = jest.fn(),
    notchEnabled = true,
  ) {
    let tree: ReactTestRenderer.ReactTestRenderer | undefined;
    await act(async () => {
      tree = ReactTestRenderer.create(
        <ThemeProvider>
          <MeScreen
            profile={{
              name: 'Maya',
              age: 26,
              completedAt: '2026-12-12T10:00:00.000Z',
              bio: 'Building daily habits',
            }}
            dashboardData={MOCK_DASHBOARD}
            notchEnabled={notchEnabled}
            onToggleNotch={onToggleNotch}
            onUpdateProfile={onUpdateProfile}
            onResetProfile={onResetProfile}
          />
        </ThemeProvider>,
      );
      await Promise.resolve();
    });
    if (!tree) {
      throw new Error('MeScreen did not mount');
    }
    return { tree, onUpdateProfile, onResetProfile, onToggleNotch };
  }

  it('renders only profile, streak, and calendar on the main Me screen', async () => {
    const { tree } = await renderMe();
    expect(tree.root.findByProps({ testID: 'me-screen' })).toBeTruthy();
    expect(tree.root.findByProps({ testID: 'me-profile-card' })).toBeTruthy();
    expect(tree.root.findByProps({ testID: 'me-age' }).props.children).toBe('26 years old');
    expect(tree.root.findByProps({ testID: 'me-streak-card' })).toBeTruthy();
    expect(tree.root.findByProps({ testID: 'me-calendar-card' })).toBeTruthy();
    expect(tree.root.findAllByProps({ testID: 'me-appearance-card' })).toHaveLength(0);
    expect(tree.root.findAllByProps({ testID: 'me-storage-card' })).toHaveLength(0);
  });

  it('allows editing and saving name and bio', async () => {
    const onUpdateProfile = jest.fn();
    const { tree } = await renderMe(onUpdateProfile);

    const editBtn = tree.root.findByProps({
      accessibilityLabel: copy.me.profile.editName,
    });
    await act(async () => {
      editBtn.props.onPress();
    });

    const inputs = tree.root.findAllByType(TextInput);
    expect(inputs).toHaveLength(2);
    await act(async () => {
      inputs[0].props.onChangeText('  arjun  ');
      inputs[1].props.onChangeText('Deep work every morning');
    });

    const saveBtn = tree.root.findByProps({
      accessibilityLabel: copy.me.profile.saveName,
    });
    await act(async () => {
      saveBtn.props.onPress();
    });

    expect(onUpdateProfile).toHaveBeenCalledWith({
      name: 'Arjun',
      bio: 'Deep work every morning',
    });
  });

  it('hosts notch toggle, appearance, storage, and two-step reset inside SettingsModal', async () => {
    const onToggleNotch = jest.fn();
    const onResetProfile = jest.fn();
    const { tree } = await renderMe(jest.fn(), onResetProfile, onToggleNotch, true);

    const settingsBtn = tree.root.findByProps({
      accessibilityLabel: copy.me.settings.openButton,
    });
    await act(async () => {
      settingsBtn.props.onPress();
    });

    expect(tree.root.findByProps({ testID: 'me-settings-modal' })).toBeTruthy();
    expect(tree.root.findByProps({ testID: 'me-appearance-card' })).toBeTruthy();
    expect(tree.root.findByProps({ testID: 'me-storage-card' })).toBeTruthy();

    const offBtn = tree.root.findByProps({
      accessibilityLabel: `${copy.me.settings.notchTitle} ${copy.me.settings.notchOff}`,
    });
    await act(async () => {
      offBtn.props.onPress();
    });
    expect(onToggleNotch).toHaveBeenCalledWith(false);

    const resetBtn = tree.root.findByProps({
      accessibilityLabel: copy.me.reset.button,
    });
    await act(async () => {
      resetBtn.props.onPress();
    });
    expect(onResetProfile).not.toHaveBeenCalled();

    const confirmBtn = tree.root.findByProps({
      accessibilityLabel: copy.me.reset.confirmButton,
    });
    await act(async () => {
      confirmBtn.props.onPress();
    });
    expect(onResetProfile).toHaveBeenCalledTimes(1);
  });
});
