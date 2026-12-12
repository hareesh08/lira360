import React from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { closedRingCount, formatNumber, ringProgress } from '../derive';
import type { FocusTrack } from '../types';
import { ActivityRings } from './ActivityRings';

type Props = {
  tracks: readonly FocusTrack[];
};

/**
 * Today's focus: one ring per planning horizon. Coral marks the long-term goal,
 * lime the short-term goal, sky today's tasks. Legend labels are intentionally
 * bold: the horizon name is the primary reading, the count supports it.
 */
export function HeroCard({ tracks }: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;
  const { width } = useWindowDimensions();
  const ringSize = Math.min(186, Math.round(width * 0.44));
  const closed = closedRingCount(tracks);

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
      <Text
        style={[type.micro, { color: colors.textMuted, marginBottom: spacing.md }]}
        maxFontSizeMultiplier={1.3}
      >
        {copy.dashboard.rings.title}
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <ActivityRings
          size={ringSize}
          rings={tracks.map(track => ({
            progress: ringProgress(track),
            color: colors[track.accent],
          }))}
        />

        <View style={{ flex: 1, marginLeft: spacing.lg, gap: spacing.md }}>
          {tracks.map(track => (
            <View
              key={track.id}
              style={{ flexDirection: 'row', alignItems: 'stretch' }}
              accessibilityLabel={copy.dashboard.rings.progressLabel(
                track.label,
                track.value,
                track.goal,
                track.unit,
              )}
            >
              <View
                style={{
                  width: 4,
                  borderRadius: 2,
                  backgroundColor: colors[track.accent],
                  marginRight: spacing.sm,
                }}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 13, lineHeight: 18, fontWeight: '700', color: colors.text }}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                >
                  {track.label}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap' }}>
                  <Text
                    style={{ fontSize: 21, fontWeight: '800', letterSpacing: -0.5, color: colors.text }}
                    maxFontSizeMultiplier={1.3}
                  >
                    {formatNumber(track.value)}
                  </Text>
                  <Text
                    style={[type.label, { color: colors.textFaint, marginLeft: 4 }]}
                    maxFontSizeMultiplier={1.3}
                    numberOfLines={1}
                  >
                    / {track.goal} {track.unit}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing.md }} />

      <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.6}>
        {copy.dashboard.rings.caption(closed)}
      </Text>
    </View>
  );
}
