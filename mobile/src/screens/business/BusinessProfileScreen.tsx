import React, { useState } from 'react';
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import {
  AnimatedPressable,
  AnimatedScreen,
  Avatar,
  Button,
  ContourLine,
  EmptyState,
  PulsingRipple,
  StarRating,
  StatusPill,
  VerifiedBadge,
} from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { timeAgo } from '../../lib/date';
import { colors, radius, spacing, type } from '../../theme';
import type { Review } from '../../types';
import type { SharedDetailParamList } from '../../navigation/types';
import { WriteReviewSheet } from './WriteReviewSheet';

type Props = NativeStackScreenProps<SharedDetailParamList, 'BusinessProfile'>;

function ReviewRow({ review }: { review: Review }) {
  return (
    <View style={styles.reviewRow}>
      <Avatar name={review.reviewerName} size={36} />
      <View style={styles.reviewBody}>
        <View style={styles.reviewHeaderRow}>
          <Text style={[type.bodyMedium, styles.reviewerName]} numberOfLines={1}>
            {review.reviewerName}
          </Text>
          <Text style={[type.caption, styles.reviewDate]}>{timeAgo(review.createdAt)}</Text>
        </View>
        <StarRating rating={review.rating} showValue={false} size={12} />
        <Text style={[type.body, styles.reviewText]}>{review.text}</Text>
      </View>
    </View>
  );
}

export function BusinessProfileScreen({ route, navigation }: Props) {
  const { businessId } = route.params;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const {
    getBusinessById,
    getPhotos,
    getReviews,
    addReview,
    isSaved,
    toggleSaved,
    getOrCreateConversation,
  } = useAppData();

  const [activePhoto, setActivePhoto] = useState(0);
  const [reviewSheetVisible, setReviewSheetVisible] = useState(false);

  const business = getBusinessById(businessId);
  const photos = getPhotos(businessId);
  const reviews = getReviews(businessId);

  if (!business || !user) {
    return (
      <AnimatedScreen>
        <EmptyState
          icon="alert-circle"
          title="Business not found"
          message="This listing may have been removed."
        />
      </AnimatedScreen>
    );
  }

  const isOwner = business.ownerUserId === user.id;
  const saved = isSaved(user.id, business.id);
  const galleryHeight = 260;

  const handleCall = () => {
    if (!business.phone) return;
    Linking.openURL(`tel:${business.phone}`);
  };

  const handleWebsite = () => {
    if (!business.website) return;
    Linking.openURL(business.website);
  };

  const handleMessage = () => {
    const conversation = getOrCreateConversation(user.id, business.id);
    navigation.navigate('Thread', { conversationId: conversation.id });
  };

  return (
    <AnimatedScreen>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        <View style={{ height: galleryHeight }}>
          {photos.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) =>
                setActivePhoto(Math.round(e.nativeEvent.contentOffset.x / width))
              }
            >
              {photos.map((photo) => (
                <Image
                  key={photo.id}
                  source={{ uri: photo.url }}
                  style={{ width, height: galleryHeight }}
                />
              ))}
            </ScrollView>
          ) : (
            <View style={[styles.galleryFallback, { height: galleryHeight }]}>
              <Ionicons name="storefront" size={40} color={colors.brandDark} />
            </View>
          )}

          {photos.length > 1 && (
            <View style={styles.dots}>
              {photos.map((p, i) => (
                <View key={p.id} style={[styles.dot, i === activePhoto && styles.dotActive]} />
              ))}
            </View>
          )}

          <AnimatedPressable
            onPress={navigation.goBack}
            accessibilityLabel="Go back"
            style={[styles.floatingButton, { top: insets.top + spacing.xs, left: spacing.md }]}
          >
            <Ionicons name="chevron-back" size={22} color={colors.white} />
          </AnimatedPressable>

          {!isOwner && (
            <AnimatedPressable
              onPress={() => toggleSaved(user.id, business.id)}
              accessibilityLabel={saved ? 'Remove from saved' : 'Save business'}
              style={[styles.floatingButton, { top: insets.top + spacing.xs, right: spacing.md }]}
            >
              <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? colors.activeNav : colors.white} />
            </AnimatedPressable>
          )}
        </View>

        <View style={styles.content}>
          <ContourLine width={140} height={44} delay={80} />

          <View style={styles.titleRow}>
            <Text style={[type.h1, styles.name]}>{business.name}</Text>
            {business.verified && <VerifiedBadge />}
          </View>
          <Text style={[type.bodyMedium, styles.usernameText]}>@{business.username}</Text>
          <Text style={[type.body, styles.meta]}>
            {business.category} · {business.areas.join(', ')}
          </Text>
          <View style={styles.ratingRow}>
            <StarRating rating={business.ratingAverage} reviewCount={business.reviewCount} size={16} />
          </View>

          {isOwner && (
            <View style={styles.ownerBanner}>
              <Text style={[type.bodyMedium, { color: colors.brandDark }]}>This is your listing</Text>
              <View style={styles.ownerStatusRow}>
                <StatusPill
                  label={
                    business.verificationStatus === 'verified'
                      ? 'Verified'
                      : business.verificationStatus === 'pending'
                        ? 'Verification pending'
                        : business.verificationStatus === 'failed'
                          ? 'Verification failed'
                          : 'Not verified'
                  }
                  tone={
                    business.verificationStatus === 'verified'
                      ? 'success'
                      : business.verificationStatus === 'pending'
                        ? 'pending'
                        : business.verificationStatus === 'failed'
                          ? 'danger'
                          : 'warning'
                  }
                />
                <StatusPill
                  label={
                    business.subscriptionStatus === 'active'
                      ? 'Live in search'
                      : business.subscriptionStatus === 'pending'
                        ? 'Payment processing'
                        : business.subscriptionStatus === 'past_due'
                          ? 'Payment past due'
                          : business.subscriptionStatus === 'failed'
                            ? 'Payment failed'
                            : 'Not subscribed'
                  }
                  tone={
                    business.subscriptionStatus === 'active'
                      ? 'success'
                      : business.subscriptionStatus === 'pending'
                        ? 'pending'
                        : business.subscriptionStatus === 'none'
                          ? 'warning'
                          : 'danger'
                  }
                />
              </View>
            </View>
          )}

          {!!business.description && <Text style={[type.body, styles.description]}>{business.description}</Text>}

          {!!business.website && (
            <AnimatedPressable
              onPress={handleWebsite}
              scaleTo={0.98}
              style={styles.websiteRow}
              accessibilityLabel={`Visit website: ${business.website.replace(/^https?:\/\//, '')}`}
            >
              <Ionicons name="link" size={16} color={colors.textLink} />
              <Text style={[type.bodyMedium, styles.websiteText]} numberOfLines={1}>
                {business.website.replace(/^https?:\/\//, '')}
              </Text>
            </AnimatedPressable>
          )}

          {!isOwner && (
            <View style={styles.actionRow}>
              <PulsingRipple color={colors.brandDark} size={58}>
                <AnimatedPressable
                  onPress={handleCall}
                  disabled={!business.phone}
                  accessibilityLabel={`Call ${business.name}`}
                  style={styles.callButton}
                >
                  <Ionicons name="call" size={22} color={colors.textOnAccent} />
                </AnimatedPressable>
              </PulsingRipple>
              <Button
                label="Message"
                onPress={handleMessage}
                variant="primary"
                icon={<Ionicons name="chatbubble-ellipses" size={17} color={colors.buttonPrimaryText} />}
                style={styles.messageButton}
              />
            </View>
          )}

          <View style={styles.divider} />

          <View style={styles.reviewsHeaderRow}>
            <Text style={[type.h2, styles.reviewsTitle]}>Reviews ({reviews.length})</Text>
            {!isOwner && (
              <AnimatedPressable onPress={() => setReviewSheetVisible(true)} accessibilityLabel="Write a review">
                <Text style={[type.bodyMedium, styles.writeReviewLink]}>Write a review</Text>
              </AnimatedPressable>
            )}
          </View>

          {reviews.length === 0 ? (
            <EmptyState
              icon="chatbox-ellipses"
              title="No reviews yet"
              message="Be the first to share how this business did."
            />
          ) : (
            reviews.map((review) => <ReviewRow key={review.id} review={review} />)
          )}
        </View>
      </ScrollView>

      <WriteReviewSheet
        visible={reviewSheetVisible}
        businessName={business.name}
        onClose={() => setReviewSheetVisible(false)}
        onSubmit={(rating, text) => {
          addReview(business.id, user, rating, text);
          setReviewSheetVisible(false);
        }}
      />
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  galleryFallback: {
    backgroundColor: colors.backgroundMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    position: 'absolute',
    bottom: spacing.sm,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: {
    backgroundColor: colors.white,
    width: 16,
  },
  floatingButton: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(32, 36, 32, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  name: {
    color: colors.textPrimary,
    flexShrink: 1,
  },
  usernameText: {
    color: colors.textLink,
    marginTop: 1,
  },
  meta: {
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  ratingRow: {
    marginTop: spacing.xs,
  },
  ownerBanner: {
    backgroundColor: colors.backgroundMuted,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginTop: spacing.md,
  },
  ownerStatusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  description: {
    color: colors.textPrimary,
    marginTop: spacing.md,
    lineHeight: 22,
  },
  websiteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    marginTop: spacing.sm,
  },
  websiteText: {
    color: colors.textLink,
    textDecorationLine: 'underline',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.buttonPrimaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageButton: {
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  reviewsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  reviewsTitle: {
    color: colors.textPrimary,
  },
  writeReviewLink: {
    color: colors.textLink,
  },
  reviewRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  reviewBody: {
    flex: 1,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewerName: {
    color: colors.textPrimary,
    flexShrink: 1,
  },
  reviewDate: {
    color: colors.textSecondary,
  },
  reviewText: {
    color: colors.textPrimary,
    marginTop: 4,
    lineHeight: 21,
  },
});
