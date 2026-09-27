import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, TextField } from '../../components';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { FadeSlideIn } from '../../components/FadeSlideIn';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, shadow, spacing, type } from '../../theme';
import type { UserType } from '../../types';
import { AnimatedAuthBackground } from './AnimatedAuthBackground';

type Mode = 'signin' | 'signup';

function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmentWrap}>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <AnimatedPressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            scaleTo={0.97}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
            accessibilityState={{ selected }}
            style={[styles.segment, selected && styles.segmentSelected]}
          >
            <Text
              style={[
                type.bodyMedium,
                { color: selected ? colors.brandDark : colors.textSecondary },
              ]}
            >
              {opt.label}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );
}

export function WelcomeAuthScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<Mode>('signin');
  const [userType, setUserType] = useState<UserType>('searcher');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      const result =
        mode === 'signup'
          ? await signUp({ name, email, phone: phone || undefined, password, userType })
          : await signIn({ email, password });
      if (!result.ok) setError(result.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.fill}>
      <AnimatedAuthBackground />
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + spacing.xl }]}
          keyboardShouldPersistTaps="handled"
        >
          <FadeSlideIn duration={500} distance={0} style={styles.brand}>
            <Text style={styles.wordmark}>Nearby</Text>
            <Text style={styles.tagline}>Find trusted local businesses near you</Text>
          </FadeSlideIn>

          <FadeSlideIn duration={500} delay={120} distance={0} style={styles.panel}>
            <SegmentedToggle
              value={mode}
              onChange={(v) => {
                setMode(v);
                setError(null);
              }}
              options={[
                { value: 'signin', label: 'Sign in' },
                { value: 'signup', label: 'Sign up' },
              ]}
            />

            {mode === 'signup' && (
              <View style={styles.userTypeWrap}>
                <Text style={[type.label, styles.sectionLabel]}>I am…</Text>
                <SegmentedToggle
                  value={userType}
                  onChange={setUserType}
                  options={[
                    { value: 'searcher', label: "I'm searching" },
                    { value: 'business_owner', label: 'I own a business' },
                  ]}
                />
              </View>
            )}

            {mode === 'signup' && (
              <TextField
                label="Full name"
                value={name}
                onChangeText={setName}
                placeholder="Thandiwe Mokoena"
                autoCapitalize="words"
                required
              />
            )}
            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              required
            />
            {mode === 'signup' && (
              <TextField
                label="Phone (optional)"
                value={phone}
                onChangeText={setPhone}
                placeholder="+27 82 123 4567"
                keyboardType="phone-pad"
              />
            )}
            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              secureTextEntry
              required
            />

            {!!error && (
              <FadeSlideIn duration={220} distance={0}>
                <Text style={styles.error}>{error}</Text>
              </FadeSlideIn>
            )}

            <Button
              label={mode === 'signup' ? 'Create account' : 'Sign in'}
              onPress={handleSubmit}
              loading={loading}
              size="lg"
              fullWidth
              style={styles.submit}
            />

            {mode === 'signup' && userType === 'business_owner' && (
              <Text style={styles.hint}>
                Next you'll verify your business and choose a subscription plan before you appear
                in search.
              </Text>
            )}
          </FadeSlideIn>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  brand: {
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  wordmark: {
    fontFamily: type.display.fontFamily,
    fontSize: 44,
    color: colors.brandDark,
  },
  tagline: {
    ...type.bodyLg,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
    textAlign: 'center',
  },
  panel: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginTop: 'auto',
    gap: spacing.xs,
    ...shadow.raised,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundMuted,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.md,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  segmentSelected: {
    backgroundColor: colors.white,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  userTypeWrap: {
    marginBottom: spacing.xs,
  },
  sectionLabel: {
    color: colors.textSecondary,
    marginBottom: spacing.xxs,
  },
  error: {
    ...type.body,
    color: colors.danger,
    marginBottom: spacing.xs,
  },
  submit: {
    marginTop: spacing.xs,
  },
  hint: {
    ...type.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
