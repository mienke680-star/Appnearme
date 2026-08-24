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

// Sign-in screen backdrop: a slow crossfade between two teal gradient
// arrangements ("shimmer") plus a few soft, slowly drifting orbs — the
// design brief's "feel alive, not static" cue for the very first screen a
// user sees.
export function AnimatedAuthBackground() {
  const { width, height } = useWindowDimensions();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [shimmer]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + shimmer.value * 0.5,
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={[colors.deepTeal, colors.midTeal]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[StyleSheet.absoluteFill, overlayStyle]}>
        <LinearGradient
          colors={[colors.midTeal, colors.deepTeal]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <DriftingOrb
        size={width * 0.7}
        color="rgba(242, 187, 22, 0.16)"
        top={-height * 0.08}
        left={-width * 0.25}
        rangeX={40}
        rangeY={30}
        duration={9000}
      />
      <DriftingOrb
        size={width * 0.55}
        color="rgba(228, 240, 234, 0.18)"
        top={height * 0.45}
        left={width * 0.55}
        rangeX={34}
        rangeY={44}
        duration={11000}
      />
      <DriftingOrb
        size={width * 0.4}
        color="rgba(242, 187, 22, 0.12)"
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
