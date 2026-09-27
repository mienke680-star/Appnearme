import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { CreateScreen } from '../screens/create/CreateScreen';
import type { CreateStackParamList } from './types';

const Stack = createNativeStackNavigator<CreateStackParamList>();

export function CreateStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Create" component={CreateScreen} />
    </Stack.Navigator>
  );
}
