import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, type } from '../theme';

interface AvatarProps {
  name: string;
  size?: number;
  isBusiness?: boolean;
}

// Solid, saturated dark tones that all support white initials on top —
// nearbyGreen/highlightYellow are excluded since they need dark text instead.
const BG_COLORS = [colors.brandDark, '#2C6B4F', colors.textPrimary];

function colorForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash + name.charCodeAt(i)) % BG_COLORS.length;
  return BG_COLORS[hash];
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({ name, size = 40, isBusiness }: AvatarProps) {
  const bg = isBusiness ? colors.brandDark : colorForName(name);
  return (
    <View
      style={[
        styles.base,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
      ]}
      accessible
      accessibilityLabel={name}
    >
      <Text style={[type.label, { color: colors.white, fontSize: size * 0.38 }]}>
        {initialsFor(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
