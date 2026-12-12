import React, { type ReactNode } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { Sparkline } from '../../../shared/ui/Sparkline';
import { formatNumber } from '../derive';
import { MOCK_HABIT_TRACE, MOCK_POINT_TRACE, MOCK_TASK_TRACE } from '../data/mock';
import type { HabitSummary, TaskSummary } from '../types';

type Props = {
  tasks: TaskSummary;
  points: number;
  habits: HabitSummary;
};

function Bars({
  values,
  color,
  height,
  fadeLast = false,
}: {
  values: readonly number[];
  color: string;
  height: number;
  fadeLast?: boolean;
}) {
  const max = Math.max(...values) || 1;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height, gap: 2 }}>
      {values.map((value, index) => {
        const active = fadeLast ? index === values.length - 1 : true;
        return (
          <View
            key={index}
            style={{
              flex: 1,
              height: Math.max(3, (value / max) * height),
              borderRadius: 2,
              backgroundColor: color,
              opacity: active ? 1 : 0.45 + (index % 3) * 0.12,
            }}
          />
        );
      })}
    </View>
  );
}

function MetricCard({
  label,
  accent,
  children,
}: {
  label: string;
  accent: string;
  children: ReactNode;
}) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;

  return (
    <View
      style={{
        flex: 1,
        minHeight: 128,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        justifyContent: 'space-between',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: accent, marginRight: 5 }}
        />
        <Text
          style={[type.micro, { color: colors.textMuted, flexShrink: 1 }]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
        >
          {label}
        </Text>
      </View>
      {children}
    </View>
  );
}

export function MetricRow({ tasks, points, habits }: Props) {
  const theme = useTheme();
  const { colors, spacing, type } = theme;
  const { width } = useWindowDimensions();
  const inner = Math.min(150, Math.max(58, (width - spacing.xl * 2 - spacing.sm * 2) / 3 - spacing.xxl));

  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <MetricCard label={copy.dashboard.metrics.tasks} accent={colors.lime}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text
            style={{ fontSize: 21, fontWeight: '800', letterSpacing: -0.6, color: colors.text }}
            maxFontSizeMultiplier={1.2}
          >
            {tasks.closed}
          </Text>
          <Text style={[type.label, { color: colors.textFaint, marginLeft: 3 }]}>
            {copy.dashboard.metrics.planned(tasks.planned)}
          </Text>
        </View>
        <Bars values={MOCK_TASK_TRACE} color={colors.lime} height={30} fadeLast />
      </MetricCard>

      <MetricCard label={copy.dashboard.metrics.points} accent={colors.coral}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text
            style={{ fontSize: 21, fontWeight: '800', letterSpacing: -0.6, color: colors.text }}
            maxFontSizeMultiplier={1.2}
          >
            {formatNumber(points)}
          </Text>
          <Text style={[type.label, { color: colors.textFaint, marginLeft: 3 }]}>
            {copy.dashboard.metrics.pointsUnit}
          </Text>
        </View>
        <Sparkline values={MOCK_POINT_TRACE} width={inner} height={30} color={colors.coral} />
      </MetricCard>

      <MetricCard label={copy.dashboard.metrics.habits} accent={colors.sky}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text
            style={{ fontSize: 21, fontWeight: '800', letterSpacing: -0.6, color: colors.text }}
            maxFontSizeMultiplier={1.2}
          >
            {habits.kept}
          </Text>
          <Text style={[type.label, { color: colors.textFaint, marginLeft: 3 }]}>
            {copy.dashboard.metrics.planned(habits.total)}
          </Text>
        </View>
        <View style={{ gap: 4 }}>
          <Bars values={MOCK_HABIT_TRACE} color={colors.sky} height={18} />
          <Text
            style={{ fontSize: 9, fontWeight: '600', color: colors.textFaint }}
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}
          >
            {copy.dashboard.metrics.lastCheckIn(habits.lastCheckIn)}
          </Text>
        </View>
      </MetricCard>
    </View>
  );
}
