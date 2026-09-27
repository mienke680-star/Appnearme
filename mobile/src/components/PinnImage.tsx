import React from 'react';
import { Image, StyleSheet } from 'react-native';
import type { ImageStyle, StyleProp } from 'react-native';

// Nearby's mascot. This is a LOCKED character reference (see
// docs/pinn/pinn-character-reference.png at the repo root) — these five
// images are crops straight out of the official reference sheet, not
// regenerated or redrawn. Never recolor, redesign, or add new poses by
// generating new art; if a new pose is needed, it has to come from another
// official reference sheet cropped the same way.
export type PinnPose = 'happy' | 'wave' | 'front' | 'thumbsup' | 'walk';

const POSE_SOURCES: Record<PinnPose, number> = {
  happy: require('../../assets/pinn/pinn-happy.png'), // small bust, default/neutral
  wave: require('../../assets/pinn/pinn-wave.png'), // both hands up — welcome/hello moments
  front: require('../../assets/pinn/pinn-front.png'), // full body, neutral — general purpose / larger contexts
  thumbsup: require('../../assets/pinn/pinn-thumbsup.png'), // winking thumbs up — success/celebration
  walk: require('../../assets/pinn/pinn-walk.png'), // walking — searching/loading moments
};

// Per the brief's size rules: small = icons/assistant avatar/small tips,
// medium = empty states/successful actions/onboarding cards, large = only
// major onboarding/welcome screens or a dedicated Ask Pinn experience.
export type PinnSize = 'small' | 'medium' | 'large';

const SIZE_PX: Record<PinnSize, number> = {
  small: 32,
  medium: 88,
  large: 176,
};

interface PinnImageProps {
  pose?: PinnPose;
  size?: PinnSize;
  style?: StyleProp<ImageStyle>;
}

export function PinnImage({ pose = 'happy', size = 'medium', style }: PinnImageProps) {
  const px = SIZE_PX[size];
  return (
    <Image
      source={POSE_SOURCES[pose]}
      style={[styles.image, { width: px, height: px }, style]}
      resizeMode="contain"
      accessible
      accessibilityLabel="Pinn, the Nearby mascot"
    />
  );
}

const styles = StyleSheet.create({
  image: {},
});
