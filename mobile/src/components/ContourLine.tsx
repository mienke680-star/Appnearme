import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '../theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

// Long enough to exceed the actual rendered path length for every line
// below, which is all the classic SVG "draw itself in" technique needs —
// strokeDashoffset counts down from this guess to 0.
const DASH_LENGTH = 240;

const LINES = [
  'M2,14 C22,2 38,26 58,14 C78,2 94,26 114,14 C130,4 142,10 158,14',
  'M2,32 C24,20 40,44 60,32 C80,20 96,44 116,32 C132,22 144,28 158,32',
  'M2,50 C20,40 42,58 62,48 C82,38 98,58 118,48 C134,40 146,44 158,48',
];

function ContourPath({ d, delay, color }: { d: string; delay: number; color: string }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [progress, delay]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: DASH_LENGTH * (1 - progress.value),
  }));

  return (
    <AnimatedPath
      d={d}
      stroke={color}
      strokeWidth={1.5}
      fill="none"
      strokeLinecap="round"
      strokeDasharray={DASH_LENGTH}
      animatedProps={animatedProps}
    />
  );
}

interface ContourLineProps {
  width?: number;
  height?: number;
  color?: string;
  delay?: number;
}

// Decorative "contour-line" motif used on business cards/profile headers —
// draws itself in like a topographic map line, echoing the "local guide" feel.
export function ContourLine({ width = 160, height = 60, color = colors.borderStrong, delay = 0 }: ContourLineProps) {
  return (
    <View style={{ width, height, pointerEvents: 'none' }}>
      <Svg width="100%" height="100%" viewBox="0 0 160 60">
        {LINES.map((d, i) => (
          <ContourPath key={i} d={d} delay={delay + i * 140} color={color} />
        ))}
      </Svg>
    </View>
  );
}
