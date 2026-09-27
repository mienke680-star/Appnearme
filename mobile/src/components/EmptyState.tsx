import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, type } from '../theme';
import { Button } from './Button';
import { PinnImage, type PinnPose } from './PinnImage';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Set for the specific empty states the brief calls out (no search
   * results, saved is empty, inbox is empty) — leave unset for a generic
   * empty state (e.g. "no reviews yet" on one business) that isn't really
   * a dedicated Pinn moment. */
  pinnPose?: PinnPose;
}

// Every empty list in the app should explain what to do next, never just a
// blank screen — this is the one place that copy lives.
export function EmptyState({ icon = 'search', title, message, actionLabel, onAction, pinnPose }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      {pinnPose ? (
        <PinnImage pose={pinnPose} size="medium" style={styles.pinn} />
      ) : (
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={28} color={colors.brandDark} />
        </View>
      )}
      <Text style={[type.h3, styles.title]}>{title}</Text>
      <Text style={[type.body, styles.message]}>{message}</Text>
      {actionLabel && onAction && (
        <Button label={actionLabel} onPress={onAction} variant="secondary" style={styles.action} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.backgroundMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  pinn: {
    marginBottom: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    marginBottom: spacing.xxs,
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
  action: {
    marginTop: spacing.lg,
  },
});
