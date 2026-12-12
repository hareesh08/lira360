import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';
import {
  buildCalendarCells,
  formatMonthTitle,
  shiftMonth,
  type CalendarCell,
} from '../calendarUtils';

type Props = {
  streakDays: number;
  today?: Date;
};

/**
 * Custom monthly calendar highlighting Today and the active streak window.
 */
export function CalendarCard({ streakDays, today = new Date() }: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;
  const [cursor, setCursor] = useState({
    year: today.getFullYear(),
    monthIndex: today.getMonth(),
  });
  const [selectedCell, setSelectedCell] = useState<CalendarCell | null>(null);

  const cells = useMemo(
    () => buildCalendarCells(cursor.year, cursor.monthIndex, today, streakDays),
    [cursor.year, cursor.monthIndex, today, streakDays],
  );

  const monthTitle = formatMonthTitle(cursor.year, cursor.monthIndex);

  const handleShift = (delta: number) => {
    setSelectedCell(null);
    setCursor(prev => shiftMonth(prev.year, prev.monthIndex, delta));
  };

  const selectedSummary = useMemo(() => {
    if (!selectedCell || !selectedCell.isoDate) {
      return null;
    }
    const status = selectedCell.isToday
      ? copy.me.calendar.todayBadge
      : selectedCell.isStreakDay
        ? copy.me.calendar.streakBadge
        : copy.me.calendar.defaultBadge;
    return `${selectedCell.isoDate} · ${status}`;
  }, [selectedCell]);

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
      testID="me-calendar-card"
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ gap: 2 }}>
          <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
            {copy.me.calendar.title}
          </Text>
          <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
            {monthTitle}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          <AnimatedPressable
            onPress={() => handleShift(-1)}
            accessibilityRole="button"
            accessibilityLabel={copy.me.calendar.prevMonth}
            style={{
              width: 48,
              height: 48,
              borderRadius: radius.pill,
              backgroundColor: colors.surfaceAlt,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.2}>
              ‹
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            onPress={() => handleShift(1)}
            accessibilityRole="button"
            accessibilityLabel={copy.me.calendar.nextMonth}
            style={{
              width: 48,
              height: 48,
              borderRadius: radius.pill,
              backgroundColor: colors.surfaceAlt,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.2}>
              ›
            </Text>
          </AnimatedPressable>
        </View>
      </View>

      <View style={{ flexDirection: 'row' }}>
        {copy.me.calendar.weekdays.map((day, idx) => (
          <View key={`${day}-${idx}`} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
            <Text style={[type.micro, { color: colors.textFaint }]} maxFontSizeMultiplier={1.2}>
              {day}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map(cell => {
          if (cell.day === null) {
            return <View key={cell.key} style={{ width: '14.285%', height: 40 }} />;
          }
          const isSelected = selectedCell?.key === cell.key;
          const bgColor = cell.isToday
            ? colors.limeSoft
            : cell.isStreakDay
              ? colors.streakBg
              : 'transparent';
          const textColor = cell.isToday
            ? colors.lime
            : cell.isStreakDay
              ? colors.streakText
              : colors.text;

          return (
            <AnimatedPressable
              key={cell.key}
              onPress={() => setSelectedCell(cell)}
              accessibilityRole="button"
              accessibilityLabel={`${cell.isoDate}`}
              style={{
                width: '14.285%',
                height: 40,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: bgColor,
                  borderWidth: isSelected || cell.isToday ? 1.5 : 0,
                  borderColor: isSelected ? colors.sky : colors.lime,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={[type.label, { color: textColor }]}
                  maxFontSizeMultiplier={1.2}
                >
                  {cell.day}
                </Text>
              </View>
            </AnimatedPressable>
          );
        })}
      </View>

      {selectedSummary ? (
        <View
          style={{
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
          }}
          testID="me-calendar-selection"
        >
          <Text style={[type.label, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
            {selectedSummary}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
