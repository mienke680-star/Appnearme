import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import {
  AnimatedPressable,
  AnimatedScreen,
  Avatar,
  BusinessCard,
  Button,
  EmptyState,
  StatusPill,
} from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { timeAgo } from '../../lib/date';
import { colors, radius, spacing, type } from '../../theme';
import type { AccountStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AccountStackParamList, 'AccountHome'>;

function SettingsRow({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <AnimatedPressable onPress={onPress} scaleTo={0.98} accessibilityLabel={label} style={styles.settingsRow}>
      <Ionicons name={icon} size={19} color={colors.deepTeal} />
      <Text style={[type.bodyMedium, styles.settingsRowLabel]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </AnimatedPressable>
  );
}

function SearcherAccount({ navigation }: Props) {
  const { user } = useAuth();
  const { getSavedBusinesses, getPhotos, getConversationsForSearcher, getBusinessById, getLastMessage } =
    useAppData();
  if (!user) return null;

  const saved = getSavedBusinesses(user.id);
  const recentConversations = getConversationsForSearcher(user.id).slice(0, 3);

  return (
    <>
      <Text style={[type.h2, styles.sectionTitle]}>Saved businesses</Text>
      {saved.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="Nothing saved yet"
          message="Tap the heart on a business card to save it here for later."
        />
      ) : (
        saved.map((business, i) => (
          <BusinessCard
            key={business.id}
            business={business}
            photoUrl={getPhotos(business.id)[0]?.url}
            index={i}
            onPress={() => navigation.navigate('BusinessProfile', { businessId: business.id })}
          />
        ))
      )}

      <Text style={[type.h2, styles.sectionTitle]}>Recent messages</Text>
      {recentConversations.length === 0 ? (
        <Text style={[type.body, styles.mutedText]}>Your message history will show up here.</Text>
      ) : (
        recentConversations.map((c) => {
          const business = getBusinessById(c.businessId);
          const last = getLastMessage(c.id);
          return (
            <AnimatedPressable
              key={c.id}
              onPress={() => navigation.navigate('Thread', { conversationId: c.id })}
              style={styles.settingsRow}
              accessibilityLabel={`Conversation with ${business?.name ?? 'business'}`}
            >
              <Avatar name={business?.name ?? '?'} isBusiness size={32} />
              <View style={styles.messagePreviewText}>
                <Text style={type.bodyMedium} numberOfLines={1}>
                  {business?.name ?? 'Business'}
                </Text>
                {!!last && (
                  <Text style={[type.caption, styles.mutedText]} numberOfLines={1}>
                    {last.text}
                  </Text>
                )}
              </View>
              {!!last && <Text style={[type.caption, styles.mutedText]}>{timeAgo(last.createdAt)}</Text>}
            </AnimatedPressable>
          );
        })
      )}
    </>
  );
}

function BusinessAccount({ navigation }: Props) {
  const { user } = useAuth();
  const { getMyBusiness, plans } = useAppData();
  if (!user) return null;
  const business = getMyBusiness(user.id);
  if (!business) return null;

  const plan = plans.find((p) => p.name === business.subscriptionPlan);

  return (
    <>
      <View style={styles.pillRow}>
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

      <Text style={[type.h2, styles.sectionTitle]}>Subscription</Text>
      <View style={styles.card}>
        <View style={styles.summaryRow}>
          <Text style={type.bodyMedium}>{plan ? `${plan.label} plan` : 'No plan selected'}</Text>
          {!!plan && <Text style={type.bodyMedium}>R{plan.priceZar}/mo</Text>}
        </View>
        <Button
          label={business.subscriptionStatus === 'failed' || business.subscriptionStatus === 'past_due' ? 'Retry payment' : 'Change plan'}
          variant="secondary"
          onPress={() =>
            business.subscriptionStatus === 'failed' || business.subscriptionStatus === 'past_due'
              ? navigation.navigate('Payment', { mode: 'retry' })
              : navigation.navigate('SubscriptionPlan')
          }
          style={styles.cardButton}
        />
      </View>

      <Text style={[type.h2, styles.sectionTitle]}>Listing</Text>
      <SettingsRow
        icon="create-outline"
        label="Edit listing details"
        onPress={() => navigation.navigate('ListingDetails', { mode: 'edit' })}
      />
      <SettingsRow
        icon="shield-checkmark-outline"
        label="Manage verification"
        onPress={() => navigation.navigate('VerificationUpload')}
      />
    </>
  );
}

export function AccountHomeScreen(props: Props) {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  if (!user) return null;

  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Avatar name={user.name} size={56} isBusiness={user.userType === 'business_owner'} />
          <View style={styles.headerText}>
            <Text style={[type.h2, styles.headerName]}>{user.name}</Text>
            <Text style={[type.caption, styles.mutedText]}>{user.email}</Text>
          </View>
        </View>

        {user.userType === 'searcher' ? <SearcherAccount {...props} /> : <BusinessAccount {...props} />}

        <Button
          label="Sign out"
          variant="ghost"
          onPress={signOut}
          icon={<Ionicons name="log-out-outline" size={18} color={colors.textLink} />}
          style={styles.signOutButton}
        />
      </ScrollView>
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  headerText: {
    flex: 1,
  },
  headerName: {
    color: colors.textPrimary,
  },
  mutedText: {
    color: colors.textSecondary,
  },
  sectionTitle: {
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  cardButton: {
    alignSelf: 'flex-start',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingsRowLabel: {
    flex: 1,
    color: colors.textPrimary,
  },
  messagePreviewText: {
    flex: 1,
  },
  signOutButton: {
    marginTop: spacing.xl,
    alignSelf: 'center',
  },
});
