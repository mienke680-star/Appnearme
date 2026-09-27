import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { BusinessToolsScreen } from '../screens/businesstools/BusinessToolsScreen';
import type { BusinessToolsStackParamList } from './types';

const Stack = createNativeStackNavigator<BusinessToolsStackParamList>();

export function BusinessToolsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BusinessTools" component={BusinessToolsScreen} />
    </Stack.Navigator>
  );
}
