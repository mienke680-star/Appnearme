import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { ListingDetailsScreen } from '../screens/onboarding/ListingDetailsScreen';
import { PaymentScreen } from '../screens/onboarding/PaymentScreen';
import { SubscriptionPlanScreen } from '../screens/onboarding/SubscriptionPlanScreen';
import { VerificationUploadScreen } from '../screens/onboarding/VerificationUploadScreen';
import { colors } from '../theme';
import type { Business } from '../types';
import type { OnboardingStackParamList } from './types';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

function initialRouteFor(business: Business): keyof OnboardingStackParamList {
  if (business.verificationStatus === 'not_started') return 'VerificationUpload';
  if (!business.listingComplete) return 'ListingDetails';
  if (!business.subscriptionPlan) return 'SubscriptionPlan';
  return 'Payment';
}

// Business owners land here right after signup (or on relaunch, until every
// setup step is done). It resumes at whichever step is still incomplete
// rather than always starting from the top.
export function OnboardingNavigator() {
  const { user } = useAuth();
  const { ensureDraftBusiness, getMyBusiness } = useAppData();
  const ranRef = useRef(false);

  useEffect(() => {
    if (!ranRef.current && user) {
      ranRef.current = true;
      ensureDraftBusiness(user.id);
    }
  }, [user, ensureDraftBusiness]);

  const business = user ? getMyBusiness(user.id) : undefined;

  if (!business) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.brandDark} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRouteFor(business)}>
      <Stack.Screen name="VerificationUpload" component={VerificationUploadScreen} />
      <Stack.Screen name="ListingDetails" component={ListingDetailsScreen} />
      <Stack.Screen name="SubscriptionPlan" component={SubscriptionPlanScreen} />
      <Stack.Screen name="Payment" component={PaymentScreen} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
