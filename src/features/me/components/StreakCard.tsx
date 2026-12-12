import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import type { DashboardData } from '../../dashboard/types';

type Props = {
  data: DashboardData;
};

/**
 * Displays streak details matching the Dashboard fire-icon streak data.
 */
export function StreakCard({ data }: Props) {
  const theme = useTheme();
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
      testID="me-streak-card"
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: spacing.md,
        }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
            {copy.me.streak.title}
          </Text>
          <Text style={[type.body, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
            {copy.me.streak.subtitle}
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.streakBg,
            borderRadius: radius.pill,
            paddingHorizontal: spacing.md,
            height: 36,
            gap: 6,
          }}
          accessibilityLabel={copy.me.streak.daysLabel(data.streakDays)}
        >
          <Text style={{ fontSize: 14 }}>🔥</Text>
          <Text
            style={{ color: colors.streakText, fontSize: 13, fontWeight: '800' }}
            maxFontSizeMultiplier={1.3}
          >
            {copy.me.streak.daysLabel(data.streakDays)}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <View
          style={{
            flex: 1,
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.lg,
            padding: spacing.md,
            gap: 2,
          }}
        >
          <Text style={[type.heading, { color: colors.sky }]} maxFontSizeMultiplier={1.3}>
            {`${data.tasks.closed}/${data.tasks.planned}`}
          </Text>
          <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
            {copy.me.streak.tasksStat}
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.lg,
            padding: spacing.md,
            gap: 2,
          }}
        >
          <Text style={[type.heading, { color: colors.lime }]} maxFontSizeMultiplier={1.3}>
            {`${data.habits.kept}/${data.habits.total}`}
          </Text>
          <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
            {copy.me.streak.habitsStat}
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.lg,
            padding: spacing.md,
            gap: 2,
          }}
        >
          <Text style={[type.heading, { color: colors.coral }]} maxFontSizeMultiplier={1.3}>
            {`${data.points}`}
          </Text>
          <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
            {copy.me.streak.pointsStat}
          </Text>
        </View>
      </View>
    </View>
  );
}
