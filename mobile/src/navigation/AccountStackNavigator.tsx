import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AccountHomeScreen } from '../screens/account/AccountHomeScreen';
import { BusinessProfileScreen } from '../screens/business/BusinessProfileScreen';
import { ConversationsListScreen } from '../screens/messages/ConversationsListScreen';
import { ThreadScreen } from '../screens/messages/ThreadScreen';
import { ListingDetailsScreen } from '../screens/onboarding/ListingDetailsScreen';
import { PaymentScreen } from '../screens/onboarding/PaymentScreen';
import { SubscriptionPlanScreen } from '../screens/onboarding/SubscriptionPlanScreen';
import { VerificationUploadScreen } from '../screens/onboarding/VerificationUploadScreen';
import type { AccountStackParamList } from './types';

const Stack = createNativeStackNavigator<AccountStackParamList>();

export function AccountStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AccountHome" component={AccountHomeScreen} />
      <Stack.Screen name="ConversationsList" component={ConversationsListScreen} />
      <Stack.Screen name="BusinessProfile" component={BusinessProfileScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
      <Stack.Screen name="ListingDetails" component={ListingDetailsScreen} />
      <Stack.Screen name="SubscriptionPlan" component={SubscriptionPlanScreen} />
      <Stack.Screen name="Payment" component={PaymentScreen} />
      <Stack.Screen name="VerificationUpload" component={VerificationUploadScreen} />
    </Stack.Navigator>
  );
}
