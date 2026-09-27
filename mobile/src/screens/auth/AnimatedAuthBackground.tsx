import React, { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '../../theme';

function DriftingOrb({
  size,
  color,
  top,
  left,
  rangeX,
  rangeY,
  duration,
}: {
  size: number;
  color: string;
  top: number;
  left: number;
  rangeX: number;
  rangeY: number;
  duration: number;
}) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [t, duration]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: t.value * rangeX - rangeX / 2 },
      { translateY: t.value * rangeY - rangeY / 2 },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.orb,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          pointerEvents: 'none',
          top,
          left,
        },
        style,
      ]}
    />
  );
}

// Sign-in screen backdrop for the Nearby Green rebrand. The brief is explicit
// that green must never wash a whole screen, so this stays a light warm-white
// canvas: a barely-there pale-mint gradient breathes in and out ("shimmer"
// without saturation), plus a few soft, slowly drifting green/yellow-tinted
// orbs at very low opacity — the "feel alive, not static" cue for the first
// screen a user sees, achieved with restraint rather than a bold color wash.
export function AnimatedAuthBackground() {
  const { width, height } = useWindowDimensions();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 7000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [shimmer]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: 0.25 + shimmer.value * 0.35,
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} />
      <Animated.View style={[StyleSheet.absoluteFill, overlayStyle]}>
        <LinearGradient
          colors={['#E9F8E2', colors.background]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <DriftingOrb
        size={width * 0.7}
        color="rgba(98, 225, 66, 0.10)"
        top={-height * 0.08}
        left={-width * 0.25}
        rangeX={40}
        rangeY={30}
        duration={9000}
      />
      <DriftingOrb
        size={width * 0.55}
        color="rgba(255, 216, 90, 0.14)"
        top={height * 0.45}
        left={width * 0.55}
        rangeX={34}
        rangeY={44}
        duration={11000}
      />
      <DriftingOrb
        size={width * 0.4}
        color="rgba(98, 225, 66, 0.08)"
        top={height * 0.72}
        left={-width * 0.1}
        rangeX={26}
        rangeY={20}
        duration={7500}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
  },
});
