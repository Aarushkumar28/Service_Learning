// story: e02s06
import React, { useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useReducedMotion } from './use-reduced-motion';

const PRESSED_SCALE = 0.96;
const PRESS_DURATION_MS = 150;

export interface PressableScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/**
 * Press feedback for tappable surfaces: 0.96 scale over 150ms ease-out,
 * skipped for disabled controls and under Reduce Motion.
 */
export function PressableScale({
  style,
  children,
  disabled,
  ...rest
}: PressableScaleProps): React.JSX.Element {
  const scale = useRef(new Animated.Value(1)).current;
  const reducedMotion = useReducedMotion();

  const animateTo = (toValue: number) => {
    Animated.timing(scale, {
      toValue,
      duration: PRESS_DURATION_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      {...rest}
      disabled={disabled}
      onPressIn={() => {
        if (!disabled && !reducedMotion) animateTo(PRESSED_SCALE);
      }}
      onPressOut={() => {
        if (!disabled && !reducedMotion) animateTo(1);
      }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
