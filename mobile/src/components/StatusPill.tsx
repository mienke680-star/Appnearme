import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, type } from '../theme';

export type StatusTone = 'success' | 'warning' | 'danger' | 'pending';

const TONE_STYLES: Record<StatusTone, { bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap }> = {
  success: { bg: colors.successBg, fg: colors.success, icon: 'checkmark-circle' },
  warning: { bg: colors.warningBg, fg: colors.warning, icon: 'time' },
  danger: { bg: colors.dangerBg, fg: colors.danger, icon: 'close-circle' },
  pending: { bg: colors.pendingBg, fg: colors.pending, icon: 'ellipsis-horizontal-circle' },
};

interface StatusPillProps {
  label: string;
  tone: StatusTone;
}

// The one place status language renders across verification + subscription
// flows, so "pending / verified / failed" always look and read the same way.
export function StatusPill({ label, tone }: StatusPillProps) {
  const t = TONE_STYLES[tone];
  return (
    <View style={[styles.base, { backgroundColor: t.bg }]}>
      <Ionicons name={t.icon} size={14} color={t.fg} />
      <Text style={[type.label, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
});
