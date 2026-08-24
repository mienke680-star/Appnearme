import React from 'react';
import type { GestureResponderEvent, StyleProp, ViewStyle } from 'react-native';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

interface AnimatedPressableProps {
  onPress?: (e: GestureResponderEvent) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  accessibilityRole?: 'button' | 'link';
  accessibilityLabel?: string;
  accessibilityState?: Record<string, boolean>;
  scaleTo?: number;
  hitSlop?: number;
  testID?: string;
}

const AnimatedTouchable = Animated.createAnimatedComponent(Pressable);

// Every tappable surface in the app routes through this so the "subtle
// press/scale feedback" from the design brief is applied consistently.
// `style` and the animated transform live on the SAME element (rather than
// split across a wrapper + inner Pressable) so layout props a caller passes
// — flex, width, padding — behave exactly as they would on a plain
// Pressable, with no dead zone between the visual box and the hit target.
export function AnimatedPressable({
  onPress,
  disabled,
  style,
  children,
  accessibilityRole = 'button',
  accessibilityLabel,
  accessibilityState,
  scaleTo = 0.96,
  hitSlop = 4,
  testID,
}: AnimatedPressableProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedTouchable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => {
        scale.value = withTiming(scaleTo, { duration: 90 });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, { duration: 140 });
      }}
      style={[style, animatedStyle, disabled && { opacity: 0.5 }]}
      hitSlop={hitSlop}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      testID={testID}
    >
      {children}
    </AnimatedTouchable>
  );
}
