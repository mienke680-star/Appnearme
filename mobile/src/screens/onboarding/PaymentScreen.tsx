import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, AnimatedScreen, Button, PinnImage, ScreenHeader, StatusPill } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, spacing, type } from '../../theme';
import type { OnboardingStackParamList } from '../../navigation/types';
import { OnboardingProgress } from './OnboardingProgress';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Payment'>;

export function PaymentScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const mode = route.params?.mode ?? 'onboarding';
  const { user } = useAuth();
  const { getMyBusiness, plans, startPayment, resolvePayment } = useAppData();
  const business = user ? getMyBusiness(user.id) : undefined;

  const status = business?.subscriptionStatus ?? 'none';
  const plan = plans.find((p) => p.name === business?.subscriptionPlan);

  useEffect(() => {
    if (status !== 'pending' || !business) return;
    const timeout = setTimeout(() => {
      resolvePayment(business.id, 'active');
    }, 2200);
    return () => clearTimeout(timeout);
  }, [status, business, resolvePayment]);

  if (!business || !plan) return null;

  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      {mode === 'retry' ? (
        <ScreenHeader title="Payment" onBack={navigation.goBack} />
      ) : (
        <OnboardingProgress step={4} />
      )}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[type.h1, styles.title]}>Pay with PayFast</Text>
        <Text style={[type.body, styles.subtitle]}>
          Secure recurring billing handled by PayFast. You'll be redirected to PayFast to complete
          checkout, then brought back here automatically.
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={type.bodyMedium}>{plan.label} plan</Text>
            <Text style={type.bodyMedium}>R{plan.priceZar}/mo</Text>
          </View>
          <Text style={[type.caption, styles.summaryHint]}>{plan.description}</Text>
        </View>

        {status === 'none' && (
          <Button
            label={`Pay R${plan.priceZar} with PayFast`}
            onPress={() => startPayment(business.id)}
            size="lg"
            fullWidth
            style={styles.actionButton}
          />
        )}

        {status === 'pending' && (
          <View style={styles.statusCard}>
            <ActivityIndicator color={colors.brandDark} />
            <Text style={[type.bodyMedium, styles.processingText]}>Processing your payment…</Text>
            <Text style={[type.caption, styles.summaryHint]}>
              PayFast sends an ITN webhook to confirm the transaction — this usually takes a few
              seconds.
            </Text>
            <AnimatedPressable
              onPress={() => resolvePayment(business.id, 'failed')}
              accessibilityLabel="Simulate a failed payment outcome"
            >
              <Text style={[type.caption, styles.sandboxLink]}>Sandbox: simulate a failed payment</Text>
            </AnimatedPressable>
          </View>
        )}

        {status === 'failed' && (
          <View style={styles.statusCard}>
            <StatusPill label="Payment failed" tone="danger" />
            <Text style={[type.caption, styles.summaryHint]}>
              PayFast couldn't confirm this payment. No charge was made — please try again.
            </Text>
            <Button
              label={`Retry payment · R${plan.priceZar}`}
              onPress={() => startPayment(business.id)}
              size="lg"
              fullWidth
              style={styles.actionButton}
            />
          </View>
        )}

        {(status === 'active' || status === 'past_due') && (
          <View style={styles.statusCard}>
            <View style={styles.celebrateRow}>
              {status === 'active' && <PinnImage pose="thumbsup" size="small" />}
              <StatusPill
                label={status === 'active' ? 'Subscription active' : 'Payment past due'}
                tone={status === 'active' ? 'success' : 'danger'}
              />
            </View>
            <Text style={[type.caption, styles.summaryHint]}>
              {status === 'active'
                ? `Your listing is now live in search for ${business.areas.length} area${business.areas.length === 1 ? '' : 's'}.`
                : 'Your last renewal failed — update payment to keep your listing visible.'}
            </Text>
            {navigation.canGoBack() && (
              <Button label="Done" onPress={navigation.goBack} style={styles.actionButton} />
            )}
          </View>
        )}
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
  summaryCard: {
    backgroundColor: colors.backgroundMuted,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryHint: {
    color: colors.textSecondary,
    marginTop: spacing.xxs,
    lineHeight: 17,
  },
  actionButton: {
    marginTop: spacing.sm,
  },
  statusCard: {
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  celebrateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  processingText: {
    color: colors.textPrimary,
  },
  sandboxLink: {
    color: colors.textLink,
    textDecorationLine: 'underline',
    marginTop: spacing.xs,
  },
});
