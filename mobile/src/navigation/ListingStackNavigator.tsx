import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { MyListingScreen } from '../screens/listing/MyListingScreen';
import { ListingDetailsScreen } from '../screens/onboarding/ListingDetailsScreen';
import type { ListingStackParamList } from './types';

const Stack = createNativeStackNavigator<ListingStackParamList>();

export function ListingStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyListing" component={MyListingScreen} />
      <Stack.Screen name="ListingDetails" component={ListingDetailsScreen} />
    </Stack.Navigator>
  );
}
