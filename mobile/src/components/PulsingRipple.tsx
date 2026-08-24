import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface PulsingRippleProps {
  children: React.ReactNode;
  color: string;
  size: number;
}

function Ring({ color, size, delay }: { color: string; size: number; delay: number }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.ease) }), -1, false),
    );
  }, [progress, delay]);

  const style = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - progress.value),
    transform: [{ scale: 1 + progress.value * 0.6 }],
  }));

  return (
    <Animated.View
      style={[
        styles.ring,
        { width: size, height: size, borderRadius: size / 2, borderColor: color, pointerEvents: 'none' },
        style,
      ]}
    />
  );
}

// Wraps the Call button with two phase-offset expanding rings — the
// "pulsing ripple ring" cue from the design brief that draws the eye to the
// primary contact action on a business profile.
export function PulsingRipple({ children, color, size }: PulsingRippleProps) {
  return (
    <View style={styles.wrap}>
      <View style={[styles.center, { width: size, height: size }]}>
        <Ring color={color} size={size} delay={0} />
        <Ring color={color} size={size} delay={900} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1.5,
  },
});
