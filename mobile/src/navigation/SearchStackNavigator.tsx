import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { BusinessProfileScreen } from '../screens/business/BusinessProfileScreen';
import { SearchScreen } from '../screens/search/SearchScreen';
import { ThreadScreen } from '../screens/messages/ThreadScreen';
import type { SearchStackParamList } from './types';

const Stack = createNativeStackNavigator<SearchStackParamList>();

export function SearchStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="BusinessProfile" component={BusinessProfileScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
    </Stack.Navigator>
  );
}
