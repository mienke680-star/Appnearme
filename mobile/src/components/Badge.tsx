import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, type } from '../theme';

export function VerifiedBadge({ compact }: { compact?: boolean }) {
  return (
    <View
      style={[styles.base, { backgroundColor: colors.verifiedBg }]}
      accessible
      accessibilityLabel="Verified business"
    >
      <Ionicons name="shield-checkmark" size={compact ? 11 : 13} color={colors.verifiedText} />
      {!compact && (
        <Text style={[type.caption, styles.text, { color: colors.verifiedText }]}>Verified</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radius.pill,
    gap: 3,
  },
  text: {
    fontFamily: type.label.fontFamily,
    fontSize: 11,
  },
});
