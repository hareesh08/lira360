import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { BootstrapPhase } from '../hooks/useWelcomeBootstrap';
import { colors } from '../../../shared/theme/colors';

interface LifeOrbProps {
  phase: BootstrapPhase;
  reduceMotion: boolean;
  coreColor?: string;
  haloColor?: string;
}

/**
 * UI-thread animated orb representing "life born" -> breathing -> morphing out.
 * All transforms and opacities run as Reanimated worklets on the native UI thread.
 */
export function LifeOrb({
  phase,
  reduceMotion,
  coreColor = colors.lifeCore,
  haloColor = colors.lifeHalo,
}: LifeOrbProps): React.JSX.Element {
  const coreScale = useSharedValue(reduceMotion ? 1 : 0.15);
  const coreOpacity = useSharedValue(0);
  const rippleScale = useSharedValue(0.6);
  const rippleOpacity = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      coreOpacity.value = withTiming(phase === 'transitioning' ? 0 : 1, { duration: 150 });
      return;
    }

    if (phase === 'spawning') {
      coreOpacity.value = withTiming(1, { duration: 280 });
      coreScale.value = withSpring(1, { damping: 12, stiffness: 120 });
      rippleOpacity.value = withSequence(
        withTiming(0.65, { duration: 120 }),
        withTiming(0, { duration: 700, easing: Easing.out(Easing.cubic) }),
      );
      rippleScale.value = withTiming(2.3, {
        duration: 820,
        easing: Easing.out(Easing.cubic),
      });
    } else if (phase === 'breathing') {
      coreScale.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 900, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.95, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        true,
      );
    } else if (phase === 'transitioning') {
      cancelAnimation(coreScale);
      coreScale.value = withTiming(3.6, {
        duration: 360,
        easing: Easing.in(Easing.cubic),
      });
      coreOpacity.value = withTiming(0, { duration: 340 });
    }
  }, [phase, reduceMotion, coreOpacity, coreScale, rippleOpacity, rippleScale]);

  const coreStyle = useAnimatedStyle(() => ({
    opacity: coreOpacity.value,
    transform: [{ scale: coreScale.value }],
  }));

  const rippleStyle = useAnimatedStyle(() => ({
    opacity: rippleOpacity.value,
    transform: [{ scale: rippleScale.value }],
  }));

  const dynamicColors = useMemo(
    () => ({
      ripple: { borderColor: coreColor },
      halo: { backgroundColor: haloColor },
      core: { backgroundColor: coreColor, shadowColor: coreColor },
    }),
    [coreColor, haloColor],
  );

  return (
    <View style={styles.container} accessible={false}>
      <Animated.View style={[styles.ripple, dynamicColors.ripple, rippleStyle]} />
      <Animated.View style={[styles.halo, dynamicColors.halo, coreStyle]}>
        <View style={[styles.core, dynamicColors.core]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: colors.lifeCore,
  },
  halo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.lifeHalo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.lifeCore,
    shadowColor: colors.lifeGlow,
    shadowOpacity: 0.85,
    shadowRadius: 18,
    elevation: 10,
  },
});
