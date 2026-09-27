import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { BusinessProfileScreen } from '../screens/business/BusinessProfileScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import { ThreadScreen } from '../screens/messages/ThreadScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="BusinessProfile" component={BusinessProfileScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
    </Stack.Navigator>
  );
}
