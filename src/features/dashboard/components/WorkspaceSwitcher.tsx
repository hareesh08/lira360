import React, { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../app/theme/ThemeProvider';
import type { Palette } from '../../../app/theme/tokens';
import { copy } from '../../../shared/copy/en';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';
import type { Accent, Workspace } from '../types';

type Props = {
  workspaces: readonly Workspace[];
  activeId: string;
  onSelect: (id: string) => void;
};

/** Trigger position in window coordinates, captured when the menu opens. */
type Anchor = { x: number; y: number; width: number };

const MENU_MIN_WIDTH = 208;
const MENU_MAX_WIDTH = 280;
const MENU_GAP = 8;
const MENU_MAX_HEIGHT = 320;
/** Used before the trigger has been measured (first open, or no measure support). */
const FALLBACK_TOP = 88;

function dotColor(accent: Accent, colors: Palette): string {
  return colors[accent];
}

/**
 * Workspace switcher: a plain-text trigger in the header that opens a dropdown of
 * the available workspaces. It is a single-choice list, and the list is data-driven,
 * so adding a workspace never changes this component.
 */
export function WorkspaceSwitcher({ workspaces, activeId, onSelect }: Props) {
  const { colors, radius, spacing, type } = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const triggerRef = useRef<React.ComponentRef<typeof View>>(null);

  const active = workspaces.find(workspace => workspace.id === activeId) ?? workspaces[0];

  if (!active) {
    return null;
  }

  const close = () => setOpen(false);

  const openMenu = () => {
    // Open first so the menu never stalls on a measurement callback; the anchor
    // only refines where it appears.
    setOpen(true);
    const node = triggerRef.current;
    if (node && typeof node.measureInWindow === 'function') {
      node.measureInWindow((x, y, width, height) => {
        setAnchor({ x, y: y + height + MENU_GAP, width });
      });
    }
  };

  const select = (id: string) => {
    setOpen(false);
    if (id !== active.id) {
      onSelect(id);
    }
  };

  const menuWidth = Math.min(
    Math.max(anchor?.width ?? MENU_MIN_WIDTH, MENU_MIN_WIDTH),
    MENU_MAX_WIDTH,
  );
  const menuLeft = Math.min(
    Math.max(anchor?.x ?? spacing.xl + insets.left, spacing.xl),
    Math.max(window.width - menuWidth - spacing.md, spacing.xl),
  );
  const menuTop = anchor?.y ?? insets.top + FALLBACK_TOP;

  return (
    <>
      <View ref={triggerRef} collapsable={false} style={{ alignSelf: 'flex-start' }}>
        <AnimatedPressable
          onPress={openMenu}
          accessibilityRole="button"
          accessibilityLabel={copy.dashboard.workspace.switchLabel(active.name)}
          accessibilityState={{ expanded: open }}
          testID="workspace-switcher"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.xs,
            minHeight: 32,
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 15,
              lineHeight: 20,
              fontWeight: '700',
              letterSpacing: -0.1,
            }}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {active.name}
          </Text>
          <Text
            style={{ color: colors.textMuted, fontSize: 12, lineHeight: 14, marginTop: 2 }}
            maxFontSizeMultiplier={1}
          >
            ▾
          </Text>
        </AnimatedPressable>
      </View>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={close}
        statusBarTranslucent
      >
        <View style={{ flex: 1 }}>
          <Pressable
            style={{ flex: 1, backgroundColor: colors.overlay }}
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel={copy.dashboard.workspace.close}
            testID="workspace-menu-backdrop"
          />

          <View
            testID="workspace-menu"
            accessibilityRole="menu"
            accessibilityLabel={copy.dashboard.workspace.menuTitle}
            style={{
              position: 'absolute',
              top: menuTop,
              left: menuLeft,
              width: menuWidth,
              maxHeight: MENU_MAX_HEIGHT,
              padding: 6,
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: colors.borderStrong,
              backgroundColor: colors.elevated,
              shadowColor: colors.shadow,
              shadowOpacity: 0.22,
              shadowRadius: 20,
              shadowOffset: { width: 0, height: 10 },
              elevation: 12,
            }}
          >
            <Text
              style={[
                type.micro,
                {
                  color: colors.textMuted,
                  paddingHorizontal: spacing.md,
                  paddingTop: spacing.xs,
                  paddingBottom: spacing.xs,
                },
              ]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
            >
              {copy.dashboard.workspace.menuTitle}
            </Text>

            <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
              {workspaces.map(workspace => {
                const selected = workspace.id === active.id;
                return (
                  <AnimatedPressable
                    key={workspace.id}
                    onPress={() => select(workspace.id)}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected }}
                    accessibilityLabel={copy.dashboard.workspace.option(workspace.name, selected)}
                    testID={`workspace-option-${workspace.id}`}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing.md,
                      minHeight: 48,
                      paddingHorizontal: spacing.md,
                      borderRadius: radius.md,
                      backgroundColor: selected ? colors.surfaceAlt : 'transparent',
                    }}
                  >
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: dotColor(workspace.accent, colors),
                      }}
                    />
                    <Text
                      style={[type.body, { color: colors.text, fontWeight: '600', flex: 1 }]}
                      numberOfLines={1}
                      maxFontSizeMultiplier={1.3}
                    >
                      {workspace.name}
                    </Text>
                    {selected ? (
                      <Text
                        style={[type.label, { color: colors.lime }]}
                        maxFontSizeMultiplier={1.2}
                      >
                        ✓
                      </Text>
                    ) : null}
                  </AnimatedPressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
