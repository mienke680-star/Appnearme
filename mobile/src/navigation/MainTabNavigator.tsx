import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { AccountStackNavigator } from './AccountStackNavigator';
import { ListingStackNavigator } from './ListingStackNavigator';
import { MessagesStackNavigator } from './MessagesStackNavigator';
import { SearchStackNavigator } from './SearchStackNavigator';
import { TabBar } from './TabBar';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const { user } = useAuth();
  const isBusinessOwner = user?.userType === 'business_owner';

  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {isBusinessOwner ? (
        <Tab.Screen
          name="ListingTab"
          component={ListingStackNavigator}
          options={{
            tabBarLabel: 'My Listing',
            tabBarIcon: ({ color, size }) => <Ionicons name="storefront" size={size} color={color} />,
          }}
        />
      ) : (
        <Tab.Screen
          name="SearchTab"
          component={SearchStackNavigator}
          options={{
            tabBarLabel: 'Search',
            tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={color} />,
          }}
        />
      )}
      <Tab.Screen
        name="MessagesTab"
        component={MessagesStackNavigator}
        options={{
          tabBarLabel: 'Messages',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubble-ellipses" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="AccountTab"
        component={AccountStackNavigator}
        options={{
          tabBarLabel: 'Account',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
