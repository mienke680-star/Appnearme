import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { AccountStackNavigator } from './AccountStackNavigator';
import { BusinessToolsStackNavigator } from './BusinessToolsStackNavigator';
import { CreateStackNavigator } from './CreateStackNavigator';
import { HomeStackNavigator } from './HomeStackNavigator';
import { ListingStackNavigator } from './ListingStackNavigator';
import { MessagesStackNavigator } from './MessagesStackNavigator';
import { PostStackNavigator } from './PostStackNavigator';
import { SavedStackNavigator } from './SavedStackNavigator';
import { SearchStackNavigator } from './SearchStackNavigator';
import { TabBar } from './TabBar';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

// Personal: Home / Explore / Post / Saved / Profile (no Messages tab —
// messaging lives inside Profile for searchers). Business: Home / Business /
// Create+ / Messages / Profile. Both role's screens are registered on the
// same navigator; only the 5 relevant to the signed-in role are rendered.
export function MainTabNavigator() {
  const { user } = useAuth();
  const isBusinessOwner = user?.userType === 'business_owner';

  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {isBusinessOwner ? (
        <>
          <Tab.Screen
            name="ListingTab"
            component={ListingStackNavigator}
            options={{
              tabBarLabel: 'Home',
              tabBarIcon: ({ color, size }) => <Ionicons name="storefront" size={size} color={color} />,
            }}
          />
          <Tab.Screen
            name="BusinessTab"
            component={BusinessToolsStackNavigator}
            options={{
              tabBarLabel: 'Business',
              tabBarIcon: ({ color, size }) => <Ionicons name="briefcase" size={size} color={color} />,
            }}
          />
          <Tab.Screen
            name="CreateTab"
            component={CreateStackNavigator}
            options={{
              tabBarLabel: 'Create',
              tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size} color={color} />,
            }}
          />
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
        </>
      ) : (
        <>
          <Tab.Screen
            name="HomeTab"
            component={HomeStackNavigator}
            options={{
              tabBarLabel: 'Home',
              tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
            }}
          />
          <Tab.Screen
            name="SearchTab"
            component={SearchStackNavigator}
            options={{
              tabBarLabel: 'Explore',
              tabBarIcon: ({ color, size }) => <Ionicons name="compass" size={size} color={color} />,
            }}
          />
          <Tab.Screen
            name="PostTab"
            component={PostStackNavigator}
            options={{
              tabBarLabel: 'Post',
              tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size} color={color} />,
            }}
          />
          <Tab.Screen
            name="SavedTab"
            component={SavedStackNavigator}
            options={{
              tabBarLabel: 'Saved',
              tabBarIcon: ({ color, size }) => <Ionicons name="heart" size={size} color={color} />,
            }}
          />
        </>
      )}
      <Tab.Screen
        name="AccountTab"
        component={AccountStackNavigator}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
