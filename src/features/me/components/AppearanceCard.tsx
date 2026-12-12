import React from 'react';
import { Text, View } from 'react-native';
import { useThemeController } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';

/**
 * Allows switching between System, Light, and Dark theme modes.
 */
export function AppearanceCard() {
  const { theme, mode, setMode } = useThemeController();
  const { colors, spacing, radius, type } = theme;

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.xl,
        gap: spacing.md,
      }}
      testID="me-appearance-card"
    >
      <View style={{ gap: spacing.xs }}>
        <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
          {copy.me.appearance.title}
        </Text>
        <Text style={[type.body, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
          {copy.me.appearance.subtitle}
        </Text>
      </View>

      <View
        style={{
          flexDirection: 'row',
          gap: spacing.sm,
          backgroundColor: colors.surfaceAlt,
          borderRadius: radius.pill,
          padding: 4,
          borderWidth: 1,
          borderColor: colors.border,
        }}
        accessibilityRole="radiogroup"
      >
        {copy.me.appearance.options.map(option => {
          const selected = mode === option.mode;
          return (
            <AnimatedPressable
              key={option.mode}
              onPress={() => setMode(option.mode)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={option.label}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: radius.pill,
                backgroundColor: selected ? colors.limeSoft : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={[
                  type.label,
                  { color: selected ? colors.lime : colors.textMuted },
                ]}
                maxFontSizeMultiplier={1.3}
              >
                {option.label}
              </Text>
            </AnimatedPressable>
          );
        })}
      </View>
    </View>
  );
}
