import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { PostScreen } from '../screens/post/PostScreen';
import type { PostStackParamList } from './types';

const Stack = createNativeStackNavigator<PostStackParamList>();

export function PostStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Post" component={PostScreen} />
    </Stack.Navigator>
  );
}
