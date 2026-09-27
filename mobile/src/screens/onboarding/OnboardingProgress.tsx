import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, type } from '../../theme';

const STEPS = ['Verify', 'Listing', 'Plan', 'Payment'];

export function OnboardingProgress({ step }: { step: 1 | 2 | 3 | 4 }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.dotsRow}>
        {STEPS.map((label, i) => {
          const index = i + 1;
          const active = index === step;
          const done = index < step;
          return (
            <React.Fragment key={label}>
              <View style={[styles.dot, (active || done) && styles.dotFilled]}>
                <Text style={[type.caption, styles.dotText, (active || done) && styles.dotTextFilled]}>
                  {index}
                </Text>
              </View>
              {i < STEPS.length - 1 && <View style={[styles.line, done && styles.lineFilled]} />}
            </React.Fragment>
          );
        })}
      </View>
      <Text style={[type.label, styles.stepLabel]}>
        Step {step} of {STEPS.length} · {STEPS[step - 1]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.backgroundMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotFilled: {
    backgroundColor: colors.brandDark,
  },
  dotText: {
    color: colors.textSecondary,
  },
  dotTextFilled: {
    color: colors.white,
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: 4,
  },
  lineFilled: {
    backgroundColor: colors.brandDark,
  },
  stepLabel: {
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
