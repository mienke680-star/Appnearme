import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedScreen, Button, StarRating, StatusPill, VerifiedBadge } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, spacing, type } from '../../theme';
import type { ListingStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<ListingStackParamList, 'MyListing'>;

function verificationPill(status: string) {
  switch (status) {
    case 'verified':
      return { label: 'Verified', tone: 'success' as const };
    case 'pending':
      return { label: 'Verification pending', tone: 'pending' as const };
    case 'failed':
      return { label: 'Verification failed', tone: 'danger' as const };
    default:
      return { label: 'Not verified yet', tone: 'warning' as const };
  }
}

function subscriptionPill(status: string) {
  switch (status) {
    case 'active':
      return { label: 'Live in search', tone: 'success' as const };
    case 'pending':
      return { label: 'Payment processing', tone: 'pending' as const };
    case 'past_due':
      return { label: 'Payment past due', tone: 'danger' as const };
    case 'failed':
      return { label: 'Payment failed', tone: 'danger' as const };
    default:
      return { label: 'Not subscribed', tone: 'warning' as const };
  }
}

export function MyListingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { getMyBusiness, getPhotos } = useAppData();
  const business = user ? getMyBusiness(user.id) : undefined;

  if (!user || !business) return null;

  const photos = getPhotos(business.id);
  const vPill = verificationPill(business.verificationStatus);
  const sPill = subscriptionPill(business.subscriptionStatus);

  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[type.h1, styles.title]}>My listing</Text>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            {photos[0] ? (
              <Image source={{ uri: photos[0].url }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.thumbFallback]}>
                <Ionicons name="storefront" size={22} color={colors.brandDark} />
              </View>
            )}
            <View style={styles.cardTopText}>
              <View style={styles.nameRow}>
                <Text style={[type.h3, styles.name]} numberOfLines={1}>
                  {business.name || 'Untitled listing'}
                </Text>
                {business.verified && <VerifiedBadge compact />}
              </View>
              <Text style={[type.caption, styles.meta]} numberOfLines={1}>
                {business.category}
                {business.areas.length > 0 ? ` · ${business.areas.join(', ')}` : ''}
              </Text>
              <StarRating rating={business.ratingAverage} reviewCount={business.reviewCount} size={13} />
            </View>
          </View>

          <View style={styles.pillRow}>
            <StatusPill label={vPill.label} tone={vPill.tone} />
            <StatusPill label={sPill.label} tone={sPill.tone} />
          </View>
        </View>

        {business.verificationStatus === 'failed' && (
          <View style={styles.alertBanner}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={[type.caption, styles.alertText]}>{business.verificationFailureReason}</Text>
          </View>
        )}

        <View style={styles.actions}>
          <Button
            label="Edit listing details"
            variant="secondary"
            onPress={() => navigation.navigate('ListingDetails', { mode: 'edit' })}
            fullWidth
            icon={<Ionicons name="create-outline" size={18} color={colors.buttonSecondaryText} />}
            style={styles.actionButton}
          />
        </View>

        <Text style={[type.caption, styles.hint]}>
          Manage your subscription plan, payment and verification from the Account tab.
        </Text>
      </ScrollView>
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  title: {
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
  },
  thumbFallback: {
    backgroundColor: colors.backgroundMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTopText: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  name: {
    color: colors.textPrimary,
    flexShrink: 1,
  },
  meta: {
    color: colors.textSecondary,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.dangerBg,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
  alertText: {
    flex: 1,
    color: colors.danger,
    lineHeight: 17,
  },
  actions: {
    marginTop: spacing.lg,
  },
  actionButton: {
    marginBottom: spacing.sm,
  },
  hint: {
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
