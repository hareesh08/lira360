import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { useReduceMotion } from '../../../shared/hooks/useReduceMotion';
import { clamp01 } from '../derive';

type RingSpec = {
  progress: number;
  color: string;
};

type Props = {
  rings: readonly RingSpec[];
  size?: number;
};

const SEGMENTS = 84;
const GAP = 5;
const STROKE_START = 13;

function SegmentedRing({
  size,
  stroke,
  progress,
  color,
}: {
  size: number;
  stroke: number;
  progress: number;
  color: string;
}) {
  const { colors } = useTheme();
  const radius = size / 2 - stroke / 2;
  const center = size / 2;
  const segmentWidth = (2 * Math.PI * radius) / SEGMENTS;
  const filled = Math.round(clamp01(progress) * SEGMENTS);

  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden>
      {Array.from({ length: SEGMENTS }, (_, index) => {
        const angle = (index / SEGMENTS) * Math.PI * 2;
        return (
          <View
            key={index}
            style={{
              position: 'absolute',
              width: segmentWidth * 0.8,
              height: stroke,
              borderRadius: stroke / 2,
              backgroundColor: index < filled ? color : colors.track,
              left: center + Math.sin(angle) * radius - (segmentWidth * 0.8) / 2,
              top: center - Math.cos(angle) * radius - stroke / 2,
              transform: [{ rotate: `${angle}rad` }],
            }}
          />
        );
      })}
    </View>
  );
}

/** Three concentric segmented space rings, drawn without SVG. */
export function ActivityRings({ rings, size = 180 }: Props) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const intro = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      intro.setValue(1);
      return;
    }
    Animated.timing(intro, {
      toValue: 1,
      duration: 720,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [intro, reduceMotion]);

  let diameter = size;
  const ringViews = rings.map((ring, index) => {
    const stroke = Math.max(8, STROKE_START - index);
    const current = diameter;
    diameter -= (stroke + GAP) * 2;
    return (
      <View
        key={index}
        style={{
          position: 'absolute',
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <SegmentedRing size={current} stroke={stroke} progress={ring.progress} color={ring.color} />
      </View>
    );
  });

  const closed = rings.filter(ring => ring.progress >= 1).length;
  const centerSize = Math.max(58, diameter + GAP * 2);

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [
          { scale: intro.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
          { rotate: intro.interpolate({ inputRange: [0, 1], outputRange: ['-14deg', '0deg'] }) },
        ],
      }}
    >
      {ringViews}
      <View
        style={{
          width: centerSize,
          height: centerSize,
          borderRadius: centerSize / 2,
          backgroundColor: colors.bg,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>
          {closed}
          <Text style={{ color: colors.textFaint, fontSize: 13, fontWeight: '600' }}>
            /{rings.length}
          </Text>
        </Text>
        <Text
          style={{
            color: colors.textFaint,
            fontSize: 9,
            fontWeight: '700',
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}
        >
          {copy.dashboard.rings.centerLabel}
        </Text>
      </View>
    </Animated.View>
  );
}
