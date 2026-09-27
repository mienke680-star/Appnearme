import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { isOnboardingComplete, useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { OnboardingNavigator } from './OnboardingNavigator';

function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.brandDark} size="large" />
    </View>
  );
}

// The three top-level trees (Auth / Onboarding / Main) are mutually
// exclusive — which one is mounted is driven entirely by auth + business
// state, not by explicit navigation calls.
export function RootNavigator() {
  const { user, isHydrating: authHydrating } = useAuth();
  const { isHydrating: dataHydrating, getMyBusiness } = useAppData();

  if (authHydrating || dataHydrating) return <LoadingScreen />;
  if (!user) return <AuthNavigator />;

  if (user.userType === 'business_owner') {
    const business = getMyBusiness(user.id);
    if (!isOnboardingComplete(business)) return <OnboardingNavigator />;
  }

  return <MainTabNavigator />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
