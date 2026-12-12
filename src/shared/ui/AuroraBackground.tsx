import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useReduceMotion } from '../hooks/useReduceMotion';

type Props = {
  style?: StyleProp<ViewStyle>;
  colors?: readonly [string, string, string];
  intensity?: number;
};

type BlobProps = {
  color: string;
  size: number;
  left: number;
  top: number;
  opacity: number;
  drift: readonly [number, number];
  duration: number;
};

function Blob({ color, size, left, top, opacity, drift, duration }: BlobProps) {
  const reduceMotion = useReduceMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();

    return () => loop.stop();
  }, [duration, progress, reduceMotion]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity,
        transform: [
          {
            translateX: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, drift[0] * size],
            }),
          },
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, drift[1] * size],
            }),
          },
          {
            scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }),
          },
        ],
      }}
    />
  );
}

/** Slow drifting colour field used behind onboarding. */
export function AuroraBackground({
  style,
  colors = ['#FF6A3D', '#C6FF4A', '#45C8F5'],
  intensity = 0.16,
}: Props) {
  const { width, height } = useWindowDimensions();

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden' }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Blob
        color={colors[0]}
        size={width * 0.95}
        left={-width * 0.35}
        top={-height * 0.12}
        opacity={intensity}
        drift={[0.08, 0.05]}
        duration={15000}
      />
      <Blob
        color={colors[1]}
        size={width * 0.75}
        left={width * 0.42}
        top={height * 0.18}
        opacity={intensity * 0.9}
        drift={[-0.06, 0.07]}
        duration={18000}
      />
      <Blob
        color={colors[2]}
        size={width * 0.85}
        left={-width * 0.1}
        top={height * 0.62}
        opacity={intensity * 0.8}
        drift={[0.05, -0.06]}
        duration={21000}
      />
    </View>
  );
}
