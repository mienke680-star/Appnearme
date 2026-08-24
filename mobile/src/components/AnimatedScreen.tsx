import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { FadeSlideIn } from './FadeSlideIn';

interface AnimatedScreenProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

// Wraps a screen's root content so every screen gets the same "fade + slight
// upward slide on entry" transition from the design brief, regardless of
// which native-stack transition the platform is using underneath.
export function AnimatedScreen({ children, style }: AnimatedScreenProps) {
  return (
    <FadeSlideIn duration={360} distance={14} style={[styles.fill, style]}>
      {children}
    </FadeSlideIn>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
