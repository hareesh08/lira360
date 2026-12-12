import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { useReduceMotion } from '../../../shared/hooks/useReduceMotion';
import {
  WEEK_MODE_ORDER,
  formatNumber,
  formatMonthDay,
  shortNumber,
  todayIndex,
  weekAverage,
  weekGoalHits,
} from '../derive';
import type { WeekMode, WeekSeries } from '../types';

type Props = {
  week: Record<WeekMode, WeekSeries>;
  now: Date;
};

const CHART_HEIGHT = 148;

function WeekBar({
  value,
  max,
  color,
  delay,
  highlight,
  valueLabel,
}: {
  value: number;
  max: number;
  color: string;
  delay: number;
  highlight: boolean;
  valueLabel: string;
}) {
  const theme = useTheme();
  const { colors } = theme;
  const reduceMotion = useReduceMotion();
  const ratio = useRef(new Animated.Value(reduceMotion ? (max > 0 ? value / max : 0) : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      ratio.setValue(max > 0 ? value / max : 0);
      return;
    }

    const animation = Animated.timing(ratio, {
      toValue: max > 0 ? value / max : 0,
      duration: 520,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [delay, max, ratio, reduceMotion, value]);

  const barHeight = ratio.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const tooltipBottom = ratio.interpolate({
    inputRange: [0, 1],
    outputRange: [6, CHART_HEIGHT + 6],
  });

  return (
    <View style={{ flex: 1, height: CHART_HEIGHT, justifyContent: 'flex-end', alignItems: 'center' }}>
      <Animated.View
        style={{ width: 21, height: barHeight, borderRadius: 11, backgroundColor: color }}
        accessibilityLabel={valueLabel}
      />
      {highlight ? (
        <Animated.View
          pointerEvents="none"
          style={{ position: 'absolute', bottom: tooltipBottom, alignItems: 'center' }}
        >
          <View
            style={{
              backgroundColor: colors.text,
              borderRadius: 8,
              paddingHorizontal: 7,
              paddingVertical: 3,
            }}
          >
            <Text
              style={{ color: colors.bg, fontSize: 10, fontWeight: '700' }}
              maxFontSizeMultiplier={1.2}
            >
              {valueLabel}
            </Text>
          </View>
          <View
            style={{
              width: 7,
              height: 7,
              backgroundColor: colors.text,
              transform: [{ rotate: '45deg' }],
              marginTop: -4,
            }}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

export function WeekCard({ week, now }: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;
  const [mode, setMode] = useState<WeekMode>('tasks');
  const [trackWidth, setTrackWidth] = useState(0);
  const pill = useRef(new Animated.Value(0)).current;

  const modeIndex = WEEK_MODE_ORDER.indexOf(mode);
  const series = week[mode];
  const values = series.days.map(day => day.value);
  const max = Math.max(...values, series.goal) * 1.12;
  const average = weekAverage(series.days);
  const hits = weekGoalHits(series.days, series.goal);
  const today = todayIndex(now);
  const start = new Date(now);
  start.setDate(start.getDate() - 6);

  useEffect(() => {
    Animated.spring(pill, {
      toValue: modeIndex,
      useNativeDriver: true,
      speed: 16,
      bounciness: 4,
    }).start();
  }, [modeIndex, pill]);

  const segmentWidth = trackWidth > 0 ? (trackWidth - 8) / WEEK_MODE_ORDER.length : 0;
  const goalTop = CHART_HEIGHT - (series.goal / max) * CHART_HEIGHT;

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.lg,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, paddingRight: spacing.md }}>
          <Text style={[type.title, { color: colors.text }]} maxFontSizeMultiplier={1.4}>
            {copy.dashboard.week.title}
          </Text>
          <Text
            style={[type.label, { color: colors.textMuted, marginTop: 2 }]}
            maxFontSizeMultiplier={1.5}
          >
            {copy.dashboard.week.range(formatMonthDay(start), formatMonthDay(now), hits, 7)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text
            style={{ fontSize: 24, fontWeight: '800', letterSpacing: -0.8, color: colors.text }}
            maxFontSizeMultiplier={1.2}
          >
            {formatNumber(average)}
          </Text>
          <Text
            style={[type.micro, { color: colors.textFaint, textAlign: 'right' }]}
            maxFontSizeMultiplier={1.3}
          >
            {copy.dashboard.week.avgFor(series.unit)}
          </Text>
        </View>
      </View>

      <View
        onLayout={event => setTrackWidth(event.nativeEvent.layout.width)}
        style={{
          marginTop: spacing.lg,
          padding: 4,
          borderRadius: radius.pill,
          backgroundColor: colors.surfaceAlt,
          flexDirection: 'row',
        }}
        accessibilityRole="tablist"
      >
        {segmentWidth > 0 ? (
          <Animated.View
            style={{
              position: 'absolute',
              top: 4,
              left: 4,
              width: segmentWidth,
              height: 32,
              borderRadius: radius.pill,
              backgroundColor: colors.elevated,
              borderWidth: 1,
              borderColor: colors.border,
              transform: [
                {
                  translateX: pill.interpolate({
                    inputRange: [0, 1, 2],
                    outputRange: [0, segmentWidth, segmentWidth * 2],
                  }),
                },
              ],
            }}
          />
        ) : null}
        {WEEK_MODE_ORDER.map((id, index) => (
          <Pressable
            key={id}
            onPress={() => setMode(id)}
            style={{ flex: 1, height: 32, alignItems: 'center', justifyContent: 'center' }}
            accessibilityRole="tab"
            accessibilityState={{ selected: modeIndex === index }}
          >
            <Text
              style={[
                type.label,
                { color: modeIndex === index ? colors.text : colors.textMuted },
              ]}
              maxFontSizeMultiplier={1.3}
            >
              {copy.dashboard.week.tabs[index]}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ marginTop: spacing.xxxl, height: CHART_HEIGHT }}>
        <Text
          style={{
            position: 'absolute',
            top: goalTop - 15,
            left: 0,
            fontSize: 10,
            fontWeight: '600',
            color: colors.textFaint,
          }}
        >
          {shortNumber(series.goal)}
        </Text>
        <View
          style={{
            position: 'absolute',
            top: goalTop,
            left: 0,
            right: 0,
            flexDirection: 'row',
            gap: 6,
          }}
          pointerEvents="none"
        >
          {Array.from({ length: 16 }, (_, index) => (
            <View key={index} style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          ))}
        </View>

        <View style={{ flexDirection: 'row', height: CHART_HEIGHT }}>
          {series.days.map((day, index) => (
            <WeekBar
              key={index}
              value={day.value}
              max={max}
              delay={index * 35}
              color={index === today ? colors.coral : colors.textFaint}
              highlight={index === today}
              valueLabel={formatNumber(day.value)}
            />
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', marginTop: spacing.sm }}>
        {series.days.map((day, index) => (
          <Text
            key={index}
            style={[
              type.micro,
              {
                flex: 1,
                textAlign: 'center',
                color: index === today ? colors.coral : colors.textMuted,
              },
            ]}
            maxFontSizeMultiplier={1.3}
          >
            {day.label}
          </Text>
        ))}
      </View>
    </View>
  );
}
