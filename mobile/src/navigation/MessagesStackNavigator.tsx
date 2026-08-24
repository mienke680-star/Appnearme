import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { BusinessProfileScreen } from '../screens/business/BusinessProfileScreen';
import { ConversationsListScreen } from '../screens/messages/ConversationsListScreen';
import { ThreadScreen } from '../screens/messages/ThreadScreen';
import type { MessagesStackParamList } from './types';

const Stack = createNativeStackNavigator<MessagesStackParamList>();

export function MessagesStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ConversationsList" component={ConversationsListScreen} />
      <Stack.Screen name="Thread" component={ThreadScreen} />
      <Stack.Screen name="BusinessProfile" component={BusinessProfileScreen} />
    </Stack.Navigator>
  );
}
