import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';
import { formatDateTime } from '../formatProfileMeta';

type Props = {
  lastLaunchAt: string | null;
  onResetProfile: () => void;
};

/**
 * Displays local-first storage status and a two-step confirmable profile reset.
 */
export function StorageCard({ lastLaunchAt, onResetProfile }: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;
  const [confirming, setConfirming] = useState(false);

  const formattedLaunch = formatDateTime(lastLaunchAt) ?? copy.me.storage.lastLaunchNever;

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.xl,
        gap: spacing.lg,
      }}
      testID="me-storage-card"
    >
      <View style={{ gap: spacing.xs }}>
        <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
          {copy.me.storage.title}
        </Text>
        <Text style={[type.body, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
          {copy.me.storage.subtitle}
        </Text>
      </View>

      <View
        style={{
          backgroundColor: colors.surfaceAlt,
          borderRadius: radius.lg,
          padding: spacing.lg,
          gap: spacing.sm,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
          <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
            {copy.me.storage.syncStatusLabel}
          </Text>
          <Text style={[type.label, { color: colors.sky }]} maxFontSizeMultiplier={1.3}>
            {copy.me.storage.syncStatusValue}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
          <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
            {copy.me.storage.lastLaunchLabel}
          </Text>
          <Text style={[type.label, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
            {formattedLaunch}
          </Text>
        </View>
      </View>

      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingTop: spacing.lg,
          gap: spacing.sm,
        }}
      >
        <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
          {copy.me.reset.title}
        </Text>
        <Text style={[type.body, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
          {confirming ? copy.me.reset.confirmPrompt : copy.me.reset.subtitle}
        </Text>

        {!confirming ? (
          <AnimatedPressable
            onPress={() => setConfirming(true)}
            accessibilityRole="button"
            accessibilityLabel={copy.me.reset.button}
            style={{
              minHeight: 48,
              borderRadius: radius.pill,
              backgroundColor: colors.coralSoft,
              borderWidth: 1,
              borderColor: colors.coral,
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: spacing.xs,
            }}
          >
            <Text style={[type.label, { color: colors.coral }]} maxFontSizeMultiplier={1.3}>
              {copy.me.reset.button}
            </Text>
          </AnimatedPressable>
        ) : (
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
            <AnimatedPressable
              onPress={() => setConfirming(false)}
              accessibilityRole="button"
              accessibilityLabel={copy.me.reset.cancelButton}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: radius.pill,
                backgroundColor: colors.surfaceAlt,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={[type.label, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
                {copy.me.reset.cancelButton}
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={() => {
                setConfirming(false);
                onResetProfile();
              }}
              accessibilityRole="button"
              accessibilityLabel={copy.me.reset.confirmButton}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: radius.pill,
                backgroundColor: colors.coral,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={[type.label, { color: colors.onAccent }]} maxFontSizeMultiplier={1.3}>
                {copy.me.reset.confirmButton}
              </Text>
            </AnimatedPressable>
          </View>
        )}
      </View>
    </View>
  );
}
