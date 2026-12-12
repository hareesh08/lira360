import React, { useMemo } from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { LifeOrb } from './components/LifeOrb';
import type { BootstrapPhase } from './hooks/useWelcomeBootstrap';
import {
  formatWelcomeGreeting,
  getTimeWelcomeTheme,
  type TimeOfDaySlot,
} from './timeTheme';
import { colors } from '../../shared/theme/colors';

interface WelcomeScreenProps {
  phase: BootstrapPhase;
  reduceMotion: boolean;
  isFirstLaunch?: boolean;
  timeSlot?: TimeOfDaySlot;
  userName?: string | null;
}

const FIRST_LAUNCH_LABELS: Record<BootstrapPhase, string> = {
  spawning: 'A spark of focus...',
  breathing: 'Waking your offline space...',
  transitioning: 'Entering Lira360',
  ready: 'Ready',
};

/**
 * Welcome screen:
 * - First launch: "Life Born" genesis experience.
 * - Returning launches: time-of-day themed greeting across 6 daily windows.
 */
export function WelcomeScreen({
  phase,
  reduceMotion,
  isFirstLaunch = true,
  timeSlot = 'morning',
  userName = null,
}: WelcomeScreenProps): React.JSX.Element {
  const timeTheme = useMemo(() => getTimeWelcomeTheme(timeSlot), [timeSlot]);

  const dynamicStyles = useMemo(() => {
    if (isFirstLaunch) {
      return {
        screen: { backgroundColor: colors.canvas },
        title: { color: colors.textPrimary },
        subtitle: { color: colors.textSecondary },
        badge: { backgroundColor: colors.lifeHalo },
        badgeText: { color: colors.lifeCore },
      };
    }
    return {
      screen: { backgroundColor: timeTheme.bg },
      title: { color: timeTheme.textPrimary },
      subtitle: { color: timeTheme.textSecondary },
      badge: { backgroundColor: timeTheme.badgeBg },
      badgeText: { color: timeTheme.badgeText },
    };
  }, [isFirstLaunch, timeTheme]);

  const titleText = isFirstLaunch
    ? 'Lira360'
    : formatWelcomeGreeting(timeTheme, userName);
  const subtitleText = isFirstLaunch
    ? FIRST_LAUNCH_LABELS[phase]
    : phase === 'transitioning'
      ? 'Opening your space...'
      : timeTheme.subtitle;
  const barStyle =
    !isFirstLaunch && timeTheme.isLightSurface ? 'dark-content' : 'light-content';

  return (
    <View style={[styles.screen, dynamicStyles.screen]} testID="welcome-screen">
      <StatusBar barStyle={barStyle} />
      <LifeOrb
        phase={phase}
        reduceMotion={reduceMotion}
        coreColor={isFirstLaunch ? colors.lifeCore : timeTheme.orbCore}
        haloColor={isFirstLaunch ? colors.lifeHalo : timeTheme.orbHalo}
      />

      <Animated.View
        entering={reduceMotion ? undefined : FadeInUp.delay(220).duration(450)}
        style={styles.textBlock}>
        {!isFirstLaunch && (
          <View style={[styles.badge, dynamicStyles.badge]}>
            <Text style={[styles.badgeText, dynamicStyles.badgeText]}>
              {timeTheme.label}
            </Text>
          </View>
        )}
        <Text style={[styles.title, dynamicStyles.title]}>{titleText}</Text>
        <Text style={[styles.subtitle, dynamicStyles.subtitle]}>{subtitleText}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  textBlock: {
    marginTop: 28,
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    textAlign: 'center',
  },
});
