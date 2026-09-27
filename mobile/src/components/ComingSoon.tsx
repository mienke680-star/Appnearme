import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, type } from '../theme';

interface ComingSoonProps {
  title: string;
  /** Written as Pinn's own voice — conversational, first person. */
  pinnSays: string;
  detail?: string;
}

// Placeholder for a brief-specified feature that isn't built yet (needs a
// data model / backend this pass deliberately doesn't add — see the
// "Business"/"Create+"/"Post" tabs). Structured as a Pinn moment — a round
// badge standing in for the character (no illustrated mascot yet, per
// product decision) plus a speech-bubble line in Pinn's voice — so dropping
// in the real artwork later is a one-component swap, not a redesign.
export function ComingSoon({ title, pinnSays, detail }: ComingSoonProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.badge}>
        <Ionicons name="location" size={26} color={colors.textOnAccent} />
      </View>
      <Text style={[type.h2, styles.title]}>{title}</Text>
      <View style={styles.bubble}>
        <Text style={[type.bodyMedium, styles.bubbleText]}>{pinnSays}</Text>
      </View>
      {!!detail && <Text style={[type.body, styles.detail]}>{detail}</Text>}
      <View style={styles.pillRow}>
        <Text style={[type.label, styles.pill]}>Coming soon</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  badge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.activeNav,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  bubble: {
    backgroundColor: colors.backgroundMuted,
    borderRadius: radius.lg,
    borderBottomLeftRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxWidth: 320,
  },
  bubbleText: {
    color: colors.textPrimary,
    textAlign: 'center',
  },
  detail: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    maxWidth: 300,
  },
  pillRow: {
    marginTop: spacing.lg,
  },
  pill: {
    color: colors.textSecondary,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
});
