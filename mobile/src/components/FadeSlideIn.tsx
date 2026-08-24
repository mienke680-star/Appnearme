import React, { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

interface FadeSlideInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  /** px to slide up from; 0 for a pure fade. */
  distance?: number;
  style?: StyleProp<ViewStyle>;
}

// Deliberately NOT using Reanimated's entering/exiting ("layout animation")
// API here. On react-native-web that API snapshots the element, switches it
// to `position: absolute` with fixed coordinates for the duration of the
// animation, and — at least on the Reanimated version this app was built
// against — never reliably switches it back afterward. On a FlatList row
// that leaves the row permanently out of flow, collapsing its parent's
// height and causing sibling rows to overlap a few seconds after mount.
// Driving opacity/translateY by hand through useAnimatedStyle never touches
// `position`, so it doesn't have that failure mode.
export function FadeSlideIn({ children, delay = 0, duration = 340, distance = 18, style }: FadeSlideInProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.cubic) }));
  }, [progress, delay, duration]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * distance }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
