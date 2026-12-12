import React, { useRef, useState } from 'react';
import { Animated, Easing, I18nManager, TextInput, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';
import { FadeIn } from '../../../shared/ui/FadeIn';
import { NAME_MAX, NAME_MIN } from '../nameRules';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  canContinue: boolean;
};

export function NameStep({ value, onChangeText, onSubmit, canContinue }: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;
  const [focused, setFocused] = useState(false);
  const focusLine = useRef(new Animated.Value(0)).current;

  const animateFocus = (to: number) => {
    Animated.timing(focusLine, {
      toValue: to,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <FadeIn delay={40}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
            <View
              style={{
                width: 26,
                height: 3,
                borderRadius: 2,
                backgroundColor: colors.lime,
                marginRight: spacing.sm,
              }}
            />
            <View style={{ flexShrink: 1 }}>
              <Animated.Text
                style={[type.micro, { color: colors.textMuted }]}
                maxFontSizeMultiplier={1.4}
              >
                {copy.onboarding.name.eyebrow}
              </Animated.Text>
            </View>
          </View>
        </FadeIn>

        <FadeIn delay={110}>
          <Animated.Text
            style={[type.hero, { color: colors.text }]}
            accessibilityRole="header"
            maxFontSizeMultiplier={1.2}
          >
            {copy.onboarding.name.title}
          </Animated.Text>
        </FadeIn>

        <FadeIn delay={180}>
          <Animated.Text
            style={[type.body, { color: colors.textMuted, marginTop: spacing.md, maxWidth: 320 }]}
            maxFontSizeMultiplier={1.6}
          >
            {copy.onboarding.name.subtitle}
          </Animated.Text>
        </FadeIn>

        <FadeIn delay={260}>
          <View style={{ marginTop: spacing.xxxl }}>
            <TextInput
              value={value}
              onChangeText={onChangeText}
              onFocus={() => {
                setFocused(true);
                animateFocus(1);
              }}
              onBlur={() => {
                setFocused(false);
                animateFocus(0);
              }}
              onSubmitEditing={() => {
                if (canContinue) {
                  onSubmit();
                }
              }}
              placeholder={copy.onboarding.name.placeholder}
              placeholderTextColor={colors.textFaint}
              style={[type.display, { color: colors.text, paddingVertical: spacing.md, paddingHorizontal: 0 }]}
              maxLength={NAME_MAX}
              autoCapitalize="words"
              autoCorrect={false}
              autoComplete="name"
              textContentType="givenName"
              returnKeyType="done"
              accessibilityLabel={copy.onboarding.name.inputLabel}
              maxFontSizeMultiplier={1.2}
              testID="onboarding-name-input"
            />
            <View style={{ height: 2, backgroundColor: colors.track, borderRadius: 1 }}>
              <Animated.View
                style={{
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: colors.lime,
                  width: focusLine.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                }}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: spacing.sm,
              }}
            >
              <Animated.Text
                style={[type.label, { color: canContinue || !focused ? colors.textFaint : colors.coral }]}
                maxFontSizeMultiplier={1.4}
              >
                {copy.onboarding.name.hint}
              </Animated.Text>
              <Animated.Text
                style={[type.label, { color: colors.textFaint }]}
                maxFontSizeMultiplier={1.4}
              >
                {copy.onboarding.name.counter(value.length, NAME_MAX)}
              </Animated.Text>
            </View>
            <View style={{ height: 1 }} />
            <Animated.Text
              style={[
                type.label,
                {
                  color: canContinue ? colors.textMuted : colors.textFaint,
                  marginTop: spacing.xs,
                },
              ]}
              maxFontSizeMultiplier={1.4}
            >
              {canContinue ? '' : `${NAME_MIN}+ letters unlocks the next step`}
            </Animated.Text>
          </View>
        </FadeIn>
      </View>

      <FadeIn delay={340}>
        <AnimatedPressable
          onPress={onSubmit}
          disabled={!canContinue}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canContinue }}
          accessibilityLabel={copy.onboarding.name.cta}
          testID="onboarding-name-continue"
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
          <Animated.Text
            style={[type.heading, { color: colors.onAccent }]}
            maxFontSizeMultiplier={1.4}
          >
            {copy.onboarding.name.cta}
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
      </FadeIn>
    </View>
  );
}
