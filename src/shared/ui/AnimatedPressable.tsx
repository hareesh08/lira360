import React, { useRef, type ReactNode } from 'react';
import {
  Animated,
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
};

/** Pressable with a tactile spring and a disabled treatment. */
export function AnimatedPressable({
  children,
  scaleTo = 0.97,
  style,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const springTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 30,
      bounciness: 4,
    }).start();
  };

  return (
    <Pressable
      {...rest}
      disabled={disabled}
      onPressIn={(event: GestureResponderEvent) => {
        springTo(scaleTo);
        onPressIn?.(event);
      }}
      onPressOut={(event: GestureResponderEvent) => {
        springTo(1);
        onPressOut?.(event);
      }}
    >
      <Animated.View
        style={[
          { transform: [{ scale }], opacity: disabled ? 0.45 : 1 },
          style,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
