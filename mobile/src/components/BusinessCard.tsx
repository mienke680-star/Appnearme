import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, type } from '../theme';
import type { Business } from '../types';
import { AnimatedPressable } from './AnimatedPressable';
import { VerifiedBadge } from './Badge';
import { FadeSlideIn } from './FadeSlideIn';
import { StarRating } from './StarRating';

interface BusinessCardProps {
  business: Business;
  photoUrl?: string;
  index?: number;
  onPress: () => void;
  isSaved?: boolean;
  onToggleSave?: () => void;
}

const STAGGER_MS = 70;
const MAX_STAGGER_INDEX = 8;

export function BusinessCard({
  business,
  photoUrl,
  index = 0,
  onPress,
  isSaved,
  onToggleSave,
}: BusinessCardProps) {
  const delay = Math.min(index, MAX_STAGGER_INDEX) * STAGGER_MS;

  return (
    <FadeSlideIn duration={340} delay={delay} distance={18} style={styles.cardOuter}>
      {/* Save is a sibling of the card's own pressable, not a child of it —
          nesting one pressable inside another renders invalid <button>-in-
          <button> HTML on web and fights over touch/click handling
          everywhere else. */}
      <AnimatedPressable onPress={onPress} scaleTo={0.98} accessibilityLabel={`${business.name}, ${business.category}`}>
        <View style={styles.card}>
          <View style={styles.imageWrap}>
            {photoUrl ? (
              <Image source={{ uri: photoUrl }} style={styles.image} />
            ) : (
              <View style={[styles.image, styles.imageFallback]}>
                <Ionicons name="storefront" size={28} color={colors.brandDark} />
              </View>
            )}
            {business.verified && (
              <View style={styles.verifiedOverlay}>
                <VerifiedBadge compact />
              </View>
            )}
          </View>

          <View style={styles.body}>
            <Text style={[type.h3, styles.name]} numberOfLines={1}>
              {business.name}
            </Text>
            <Text style={[type.caption, styles.meta]} numberOfLines={1}>
              {business.category} · {business.areas[0]}
              {business.areas.length > 1 ? ` +${business.areas.length - 1}` : ''}
            </Text>
            <View style={styles.footerRow}>
              <StarRating rating={business.ratingAverage} reviewCount={business.reviewCount} size={13} />
              {business.distanceKm != null && (
                <Text style={[type.caption, styles.distance]}>
                  {business.distanceKm < 1
                    ? `${Math.round(business.distanceKm * 1000)} m`
                    : `${business.distanceKm.toFixed(1)} km`}
                </Text>
              )}
            </View>
          </View>
        </View>
      </AnimatedPressable>

      {onToggleSave && (
        <AnimatedPressable
          onPress={onToggleSave}
          scaleTo={0.85}
          accessibilityLabel={isSaved ? 'Remove from saved' : 'Save business'}
          style={styles.saveButton}
        >
          <Ionicons
            name={isSaved ? 'heart' : 'heart-outline'}
            size={18}
            color={isSaved ? colors.activeNav : colors.white}
          />
        </AnimatedPressable>
      )}
    </FadeSlideIn>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    position: 'relative',
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  imageWrap: {
    height: 140,
    backgroundColor: colors.backgroundMuted,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedOverlay: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
  },
  saveButton: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(32, 36, 32, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: spacing.sm,
    gap: 2,
  },
  name: {
    color: colors.textPrimary,
  },
  meta: {
    color: colors.textSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xxs,
  },
  distance: {
    color: colors.textSecondary,
  },
});
