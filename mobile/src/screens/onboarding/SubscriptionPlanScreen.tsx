import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, AnimatedScreen, Button } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, spacing, type } from '../../theme';
import type { SubscriptionPlan } from '../../types';
import type { OnboardingStackParamList } from '../../navigation/types';
import { OnboardingProgress } from './OnboardingProgress';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'SubscriptionPlan'>;

function PlanCard({
  plan,
  selected,
  onSelect,
}: {
  plan: SubscriptionPlan;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <AnimatedPressable
      onPress={onSelect}
      scaleTo={0.98}
      accessibilityLabel={`${plan.label} plan, R${plan.priceZar} per month`}
      accessibilityState={{ selected }}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={styles.cardHeader}>
        <Text style={[type.h2, styles.planLabel]}>{plan.label}</Text>
        {selected && <Ionicons name="checkmark-circle" size={22} color={colors.brandDark} />}
      </View>
      <Text style={styles.price}>
        R{plan.priceZar}
        <Text style={styles.priceCycle}> / month</Text>
      </Text>
      <Text style={[type.body, styles.description]}>{plan.description}</Text>
      <View style={styles.metaRow}>
        <View style={styles.metaChip}>
          <Ionicons name="location" size={13} color={colors.textSecondary} />
          <Text style={[type.caption, styles.metaText]}>
            {plan.areaLimit === 'unlimited' ? 'Unlimited areas' : `${plan.areaLimit} area${plan.areaLimit > 1 ? 's' : ''}`}
          </Text>
        </View>
        <View style={styles.metaChip}>
          <Ionicons name="trending-up" size={13} color={colors.textSecondary} />
          <Text style={[type.caption, styles.metaText]}>
            {plan.placement === 'top' ? 'Top placement' : plan.placement === 'priority' ? 'Priority placement' : 'Standard placement'}
          </Text>
        </View>
      </View>
    </AnimatedPressable>
  );
}

export function SubscriptionPlanScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { getMyBusiness, selectPlan, plans } = useAppData();
  const business = user ? getMyBusiness(user.id) : undefined;

  if (!business) return null;

  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <OnboardingProgress step={3} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[type.h1, styles.title]}>Choose a subscription plan</Text>
        <Text style={[type.body, styles.subtitle]}>
          A subscription keeps your listing live in search results for your chosen areas. Billed
          monthly via PayFast, cancel anytime.
        </Text>

        {plans.map((plan) => (
          <PlanCard
            key={plan.name}
            plan={plan}
            selected={business.subscriptionPlan === plan.name}
            onSelect={() => selectPlan(business.id, plan.name)}
          />
        ))}

        <Button
          label="Continue to payment"
          onPress={() => navigation.navigate('Payment')}
          disabled={!business.subscriptionPlan}
          size="lg"
          fullWidth
          style={styles.continueButton}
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
  title: {
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 21,
  },
  card: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardSelected: {
    borderColor: colors.brandDark,
    backgroundColor: colors.backgroundMuted,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planLabel: {
    color: colors.textPrimary,
  },
  price: {
    fontFamily: type.display.fontFamily,
    fontSize: 26,
    color: colors.brandDark,
    marginTop: spacing.xxs,
  },
  priceCycle: {
    fontFamily: type.body.fontFamily,
    fontSize: 14,
    color: colors.textSecondary,
  },
  description: {
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metaText: {
    color: colors.textSecondary,
  },
  continueButton: {
    marginTop: spacing.sm,
  },
});
