import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, I18nManager, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { useReduceMotion } from '../../../shared/hooks/useReduceMotion';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';
import { FadeIn } from '../../../shared/ui/FadeIn';

type Props = {
  name: string;
  onBack: () => void;
  onFinish: () => void;
};

function Burst({ color }: { color: string }) {
  const reduceMotion = useReduceMotion();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, reduceMotion]);

  const dots = useMemo(
    () =>
      Array.from({ length: 10 }, (_, index) => ({
        angle: (index / 10) * Math.PI * 2,
        distance: 64 + (index % 3) * 16,
        size: index % 2 === 0 ? 6 : 4,
      })),
    [],
  );

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {dots.map((dot, index) => (
        <Animated.View
          key={index}
          style={{
            position: 'absolute',
            width: dot.size,
            height: dot.size,
            borderRadius: dot.size / 2,
            backgroundColor: color,
            opacity: progress.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] }),
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, Math.cos(dot.angle) * dot.distance],
                }),
              },
              {
                translateY: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, Math.sin(dot.angle) * dot.distance],
                }),
              },
              { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

export function WelcomeStep({ name, onBack, onFinish }: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Burst color={colors.coral} />

        <FadeIn delay={40}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: 26,
                height: 3,
                borderRadius: 2,
                backgroundColor: colors.lime,
                marginRight: spacing.sm,
              }}
            />
            <Animated.Text style={[type.micro, { color: colors.textMuted }]} maxFontSizeMultiplier={1.4}>
              {copy.onboarding.welcome.eyebrow}
            </Animated.Text>
          </View>
        </FadeIn>

        <FadeIn delay={120}>
          <Animated.Text
            style={[type.hero, { color: colors.text, marginTop: spacing.lg }]}
            accessibilityRole="header"
            maxFontSizeMultiplier={1.2}
          >
            {copy.onboarding.welcome.title}
          </Animated.Text>
          <Animated.Text
            style={[type.hero, { color: colors.lime }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.1}
          >
            {name}
          </Animated.Text>
        </FadeIn>

        <FadeIn delay={200}>
          <Animated.Text
            style={[type.body, { color: colors.textMuted, marginTop: spacing.md, maxWidth: 320 }]}
            maxFontSizeMultiplier={1.6}
          >
            {copy.onboarding.welcome.subtitle}
          </Animated.Text>
        </FadeIn>

        <FadeIn delay={280}>
          <View style={{ marginTop: spacing.xxl, gap: spacing.md }}>
            {copy.onboarding.welcome.chips.map(chip => (
              <View key={chip} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: colors.lime,
                    marginRight: spacing.md,
                  }}
                />
                <Animated.Text
                  style={[type.label, { color: colors.textMuted }]}
                  maxFontSizeMultiplier={1.6}
                >
                  {chip}
                </Animated.Text>
              </View>
            ))}
          </View>
        </FadeIn>
      </View>

      <FadeIn delay={360}>
        <AnimatedPressable
          onPress={onFinish}
          accessibilityRole="button"
          accessibilityLabel={copy.onboarding.welcome.cta}
          testID="onboarding-finish"
          style={{
            backgroundColor: colors.lime,
            borderRadius: radius.pill,
            height: 58,
            paddingHorizontal: spacing.xxl,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Animated.Text style={[type.heading, { color: colors.onAccent }]} maxFontSizeMultiplier={1.4}>
            {copy.onboarding.welcome.cta}
          </Animated.Text>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: colors.onAccent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Animated.Text
              style={{
                color: colors.lime,
                fontSize: 18,
                fontWeight: '800',
                transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
              }}
            >
              →
            </Animated.Text>
          </View>
        </AnimatedPressable>

        <AnimatedPressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={copy.onboarding.welcome.editDetails}
          style={{ alignSelf: 'center', paddingVertical: spacing.md, paddingHorizontal: spacing.lg }}
        >
          <Animated.Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.4}>
            {copy.onboarding.welcome.editDetails}
          </Animated.Text>
        </AnimatedPressable>
      </FadeIn>
    </View>
  );
}
