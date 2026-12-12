import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';
import { TabIcon } from './NavIcons';

type Props = {
  active: number;
  onChange: (index: number) => void;
  bottom: number;
  left: number;
  right: number;
};

/** Floating icon-only tab bar for Home, Spaces, Goals, and Me. */
export function TabBar({ active, onChange, bottom, left, right }: Props) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      style={{
        position: 'absolute',
        left: spacing.xl + left,
        right: spacing.xl + right,
        bottom: bottom + spacing.md,
        height: 60,
        borderRadius: radius.pill,
        backgroundColor: colors.elevated,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 6,
        shadowColor: colors.shadow,
        shadowOpacity: 0.18,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
        elevation: 8,
      }}
      accessibilityRole="tablist"
    >
      {copy.dashboard.tabs.map((label, index) => {
        const selected = index === active;
        const iconColor = selected ? colors.lime : colors.textMuted;
        return (
          <View key={label} style={{ flex: 1 }}>
            <AnimatedPressable
              onPress={() => onChange(index)}
              scaleTo={0.92}
              style={{
                height: 48,
                borderRadius: radius.pill,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: selected ? colors.limeSoft : 'transparent',
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
            >
              <TabIcon index={index} color={iconColor} active={selected} />
            </AnimatedPressable>
          </View>
        );
      })}
    </View>
  );
}
