import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { BusinessProfileScreen } from '../screens/business/BusinessProfileScreen';
import { SavedScreen } from '../screens/saved/SavedScreen';
import { ThreadScreen } from '../screens/messages/ThreadScreen';
import type { SavedStackParamList } from './types';

const Stack = createNativeStackNavigator<SavedStackParamList>();

export function SavedStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Saved" component={SavedScreen} />
      <Stack.Screen name="BusinessProfile" component={BusinessProfileScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
    </Stack.Navigator>
  );
}
