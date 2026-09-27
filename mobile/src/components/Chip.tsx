import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { colors, radius, spacing, type } from '../theme';
import { AnimatedPressable } from './AnimatedPressable';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}

export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <AnimatedPressable
      onPress={onPress}
      scaleTo={0.94}
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      style={[styles.base, selected && styles.selected]}
    >
      <Text style={[type.label, styles.label, selected && styles.labelSelected]} numberOfLines={1}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginRight: spacing.xs,
  },
  selected: {
    backgroundColor: colors.activeNav,
    borderColor: colors.activeNav,
  },
  label: {
    color: colors.textPrimary,
  },
  labelSelected: {
    color: colors.textOnAccent,
  },
});
