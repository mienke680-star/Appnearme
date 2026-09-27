import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, AnimatedScreen, Button, PinnImage, StatusPill } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, spacing, type } from '../../theme';
import type { OnboardingStackParamList } from '../../navigation/types';
import { OnboardingProgress } from './OnboardingProgress';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'VerificationUpload'>;

function UploadTile({
  label,
  hint,
  added,
  onPress,
}: {
  label: string;
  hint: string;
  added: boolean;
  onPress: () => void;
}) {
  return (
    <AnimatedPressable
      onPress={onPress}
      scaleTo={0.98}
      accessibilityLabel={label}
      accessibilityState={{ selected: added }}
      style={[styles.tile, added && styles.tileAdded]}
    >
      <Ionicons
        name={added ? 'checkmark-circle' : 'cloud-upload-outline'}
        size={24}
        color={added ? colors.success : colors.brandDark}
      />
      <View style={styles.tileText}>
        <Text style={type.bodyMedium}>{label}</Text>
        <Text style={[type.caption, styles.tileHint]}>{added ? 'Added' : hint}</Text>
      </View>
    </AnimatedPressable>
  );
}

export function VerificationUploadScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { getMyBusiness, submitVerification, resolveVerification } = useAppData();
  const [idAdded, setIdAdded] = useState(false);
  const [regDocAdded, setRegDocAdded] = useState(false);

  const business = user ? getMyBusiness(user.id) : undefined;
  const status = business?.verificationStatus ?? 'not_started';

  // Simulated provider turnaround — a real integration resolves this via a
  // Smile ID / Onfide webhook hitting the backend, not a client-side timer.
  useEffect(() => {
    if (status !== 'pending' || !business) return;
    const timeout = setTimeout(() => {
      resolveVerification(business.id, 'verified');
    }, 2600);
    return () => clearTimeout(timeout);
  }, [status, business, resolveVerification]);

  if (!business) return null;

  const canSubmit = idAdded && regDocAdded && status === 'not_started';

  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <OnboardingProgress step={1} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[type.h1, styles.title]}>Verify your identity & business</Text>
        <Text style={[type.body, styles.subtitle]}>
          We use a third-party verification provider (Smile ID / Onfido) to confirm who you are and
          that your business is registered. This keeps Nearby trustworthy for everyone searching.
        </Text>

        <UploadTile
          label="ID document"
          hint="South African ID or passport photo"
          added={idAdded}
          onPress={() => setIdAdded((v) => !v)}
        />
        <UploadTile
          label="Business registration document"
          hint="CIPC registration or trading licence"
          added={regDocAdded}
          onPress={() => setRegDocAdded((v) => !v)}
        />

        {status === 'not_started' && (
          <Button
            label="Submit for verification"
            onPress={() => submitVerification(business.id)}
            disabled={!canSubmit}
            size="lg"
            fullWidth
            style={styles.actionButton}
          />
        )}

        {status === 'pending' && (
          <View style={styles.statusCard}>
            <StatusPill label="Verification pending" tone="pending" />
            <Text style={[type.caption, styles.statusHint]}>
              Usually takes a few minutes. We'll email you the outcome — you can continue setting up
              your listing in the meantime.
            </Text>
            <AnimatedPressable
              onPress={() =>
                resolveVerification(
                  business.id,
                  'failed',
                  'Business registration document was blurry / unreadable. Please re-upload a clearer scan.',
                )
              }
              accessibilityLabel="Simulate a failed verification outcome"
            >
              <Text style={[type.caption, styles.sandboxLink]}>
                Sandbox: simulate a failed outcome instead
              </Text>
            </AnimatedPressable>
          </View>
        )}

        {status === 'verified' && (
          <View style={styles.statusCard}>
            <View style={styles.celebrateRow}>
              <PinnImage pose="thumbsup" size="small" />
              <StatusPill label="Verified" tone="success" />
            </View>
            <Text style={[type.caption, styles.statusHint]}>You're verified — let's build your listing.</Text>
          </View>
        )}

        {status === 'failed' && (
          <View style={styles.statusCard}>
            <StatusPill label="Verification failed" tone="danger" />
            <Text style={[type.caption, styles.statusHint]}>{business.verificationFailureReason}</Text>
            <Button
              label="Resubmit documents"
              variant="secondary"
              onPress={() => {
                setIdAdded(false);
                setRegDocAdded(false);
                resolveVerification(business.id, 'not_started');
              }}
              style={styles.retryButton}
            />
          </View>
        )}

        {status !== 'not_started' && (
          <Button
            label="Continue"
            onPress={() => navigation.navigate('ListingDetails', { mode: 'onboarding' })}
            size="lg"
            fullWidth
            style={styles.actionButton}
          />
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
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  tileAdded: {
    borderColor: colors.success,
    backgroundColor: colors.successBg,
  },
  tileText: {
    flex: 1,
  },
  tileHint: {
    color: colors.textSecondary,
    marginTop: 1,
  },
  actionButton: {
    marginTop: spacing.md,
  },
  statusCard: {
    backgroundColor: colors.backgroundMuted,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  celebrateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusHint: {
    color: colors.textSecondary,
    lineHeight: 18,
  },
  retryButton: {
    marginTop: spacing.xs,
  },
  sandboxLink: {
    color: colors.textLink,
    textDecorationLine: 'underline',
  },
});
