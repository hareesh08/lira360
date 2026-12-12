import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { useThemeController } from '../../app/theme/ThemeProvider';
import { copy } from '../copy/en';

const SIZE = 40;

function SunIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 16, height: 16, alignItems: 'center', justifyContent: 'center' }}>
      {[0, 45, 90, 135].map(angle => (
        <View
          key={angle}
          style={{
            position: 'absolute',
            width: 16,
            height: 1.6,
            borderRadius: 1,
            backgroundColor: color,
            transform: [{ rotate: `${angle}deg` }],
          }}
        />
      ))}
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
    </View>
  );
}

function MoonIcon({ color, cutout }: { color: string; cutout: string }) {
  return (
    <View style={{ width: 16, height: 16, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: color }} />
      <View
        style={{
          position: 'absolute',
          width: 12,
          height: 12,
          borderRadius: 6,
          backgroundColor: cutout,
          left: 7,
          top: 0,
        }}
      />
    </View>
  );
}

/** Single round button that flips between light and dark mode. */
export function ThemeToggle() {
  const { theme, scheme, toggle } = useThemeController();
  const { colors } = theme;
  const dark = scheme === 'dark';
  const offset = useRef(new Animated.Value(dark ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(offset, {
      toValue: dark ? 1 : 0,
      duration: 240,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [dark, offset]);

  return (
    <Pressable
      onPress={toggle}
      hitSlop={10}
      accessibilityRole="switch"
      accessibilityState={{ checked: dark }}
      accessibilityLabel={dark ? copy.dashboard.theme.toLight : copy.dashboard.theme.toDark}
      testID="theme-toggle"
    >
      <View
        style={{
          width: SIZE,
          height: SIZE,
          borderRadius: SIZE / 2,
          backgroundColor: colors.surfaceAlt,
          borderWidth: 1,
          borderColor: colors.borderStrong,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Animated.View
          style={{
            position: 'absolute',
            opacity: offset.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [
              {
                rotate: offset.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-90deg'] }),
              },
              {
                scale: offset.interpolate({ inputRange: [0, 1], outputRange: [1, 0.7] }),
              },
            ],
          }}
        >
          <SunIcon color={colors.text} />
        </Animated.View>
        <Animated.View
          style={{
            position: 'absolute',
            opacity: offset,
            transform: [
              {
                rotate: offset.interpolate({ inputRange: [0, 1], outputRange: ['90deg', '0deg'] }),
              },
              {
                scale: offset.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }),
              },
            ],
          }}
        >
          <MoonIcon color={colors.text} cutout={colors.surfaceAlt} />
        </Animated.View>
      </View>
    </Pressable>
  );
}
