import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, AnimatedScreen, Avatar, Button, StatusPill } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../lib/date';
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
      <Ionicons name={icon} size={19} color={colors.brandDark} />
      <Text style={[type.bodyMedium, styles.settingsRowLabel]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </AnimatedPressable>
  );
}

function SearcherAccount({ navigation }: Props) {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <>
      <Text style={[type.h2, styles.sectionTitle]}>Activity</Text>
      <SettingsRow
        icon="chatbubble-ellipses-outline"
        label="Messages"
        onPress={() => navigation.navigate('ConversationsList')}
      />
      <SettingsRow
        icon="heart-outline"
        label="Saved"
        onPress={() => navigation.getParent()?.navigate('SavedTab' as never)}
      />

      <Text style={[type.h2, styles.sectionTitle]}>About you</Text>
      <View style={styles.card}>
        <View style={styles.summaryRow}>
          <Text style={[type.body, styles.mutedText]}>Member since</Text>
          <Text style={type.bodyMedium}>{formatDate(user.createdAt)}</Text>
        </View>
      </View>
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
            <Text style={[type.bodyMedium, styles.username]}>@{user.username}</Text>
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
  username: {
    color: colors.textLink,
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
  signOutButton: {
    marginTop: spacing.xl,
    alignSelf: 'center',
  },
});
