import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../app/theme/ThemeProvider';
import { copy } from '../../shared/copy/en';
import { useReduceMotion } from '../../shared/hooks/useReduceMotion';
import { AuroraBackground } from '../../shared/ui/AuroraBackground';
import { parseAge } from './ageRules';
import { displayName, isValidName, normalizeName } from './nameRules';
import { AgeStep } from './steps/AgeStep';
import { NameStep } from './steps/NameStep';
import { WelcomeStep } from './steps/WelcomeStep';

/**
 * Step registry. To add onboarding later, append an id here and a branch in
 * `renderStep`; navigation, progress and transitions scale automatically.
 */
const STEPS = ['name', 'age', 'welcome'] as const;
type StepId = (typeof STEPS)[number];

type Props = {
  onComplete: (name: string, age: number) => void;
  /** Existing profile (from an older install) that still needs an age. */
  initialName?: string;
  /** Jump straight to the age step, e.g. when a profile has no age yet. */
  startAtAge?: boolean;
};

export function OnboardingFlow({ onComplete, initialName = '', startAtAge = false }: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();

  const [index, setIndex] = useState(startAtAge ? 1 : 0);
  const [name, setName] = useState(initialName);
  const [age, setAge] = useState('');

  const enter = useRef(new Animated.Value(1)).current;
  const exit = useRef(new Animated.Value(0)).current;

  const step: StepId = STEPS[index];
  const ageValue = parseAge(age);

  const canContinue = useMemo(() => {
    if (step === 'name') {
      return isValidName(name);
    }
    if (step === 'age') {
      return ageValue !== null;
    }
    return true;
  }, [ageValue, name, step]);

  const goTo = useCallback(
    (nextIndex: number) => {
      if (reduceMotion) {
        setIndex(nextIndex);
        return;
      }

      Animated.timing(exit, {
        toValue: 1,
        duration: 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) {
          return;
        }
        setIndex(nextIndex);
        enter.setValue(0);
        exit.setValue(0);
        Animated.timing(enter, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      });
    },
    [enter, exit, reduceMotion],
  );

  const finish = () => {
    if (ageValue !== null) {
      onComplete(displayName(name), ageValue);
    }
  };

  const renderStep = () => {
    if (step === 'name') {
      return (
        <NameStep
          value={name}
          onChangeText={value => setName(normalizeName(value))}
          onSubmit={() => goTo(1)}
          canContinue={canContinue}
        />
      );
    }

    if (step === 'age') {
      return (
        <AgeStep
          value={age}
          onChangeText={setAge}
          onSubmit={() => goTo(2)}
          canContinue={canContinue}
        />
      );
    }

    return (
      <WelcomeStep
        name={displayName(name)}
        onBack={() => goTo(1)}
        onFinish={finish}
      />
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AuroraBackground />

      <View
        testID="onboarding-screen"
        style={{
          flex: 1,
          paddingTop: insets.top + spacing.md,
          paddingBottom: insets.bottom + spacing.lg,
          paddingHorizontal: spacing.xxl,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: 30,
                height: 30,
                borderRadius: 9,
                backgroundColor: colors.lime,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: colors.onAccent, fontWeight: '800', fontSize: 16 }}>L</Text>
            </View>
            <Text
              style={[type.heading, { color: colors.text, marginLeft: spacing.sm }]}
              maxFontSizeMultiplier={1.4}
            >
              {copy.onboarding.brand}
            </Text>
          </View>
          <Text style={[type.micro, { color: colors.textFaint }]} maxFontSizeMultiplier={1.4}>
            {copy.onboarding.step(index + 1, STEPS.length)}
          </Text>
        </View>

        <Animated.View
          style={{
            flex: 1,
            opacity: Animated.multiply(
              enter,
              exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            ),
            transform: [
              {
                translateY: Animated.add(
                  enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }),
                  exit.interpolate({ inputRange: [0, 1], outputRange: [0, -16] }),
                ),
              },
            ],
          }}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {renderStep()}
          </ScrollView>
        </Animated.View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: spacing.md }}>
          {STEPS.map((id, dotIndex) => (
            <View
              key={id}
              style={{
                width: dotIndex === index ? 22 : 7,
                height: 7,
                borderRadius: radius.pill,
                backgroundColor: dotIndex === index ? colors.lime : colors.track,
              }}
            />
          ))}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
