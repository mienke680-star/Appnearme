import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

import { AnimatedPressable } from '../components/AnimatedPressable';
import { colors, radius, spacing, type } from '../theme';

const INDICATOR_WIDTH = 28;

// Custom tab bar so we can render the "sliding gold indicator under the
// active tab" from the design brief — the stock bottom-tabs bar has no hook
// for that.
export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [containerWidth, setContainerWidth] = useState(0);
  const indicatorX = useSharedValue(0);
  const tabWidth = containerWidth / Math.max(state.routes.length, 1);

  useEffect(() => {
    if (containerWidth > 0) {
      const center = tabWidth * state.index + tabWidth / 2 - INDICATOR_WIDTH / 2;
      indicatorX.value = withSpring(center, { damping: 20, stiffness: 220, mass: 0.6 });
    }
  }, [state.index, containerWidth, tabWidth, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  return (
    <View
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {containerWidth > 0 && (
        <Animated.View style={[styles.indicator, indicatorStyle, { pointerEvents: 'none' }]} />
      )}
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const label =
            (typeof options.tabBarLabel === 'string' ? options.tabBarLabel : undefined) ??
            options.title ??
            route.name;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <AnimatedPressable
              key={route.key}
              onPress={onPress}
              scaleTo={0.92}
              style={styles.tab}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
            >
              {options.tabBarIcon?.({
                focused,
                color: focused ? colors.brandDark : colors.textSecondary,
                size: 22,
              })}
              <Text
                style={[
                  type.caption,
                  styles.label,
                  { color: focused ? colors.brandDark : colors.textSecondary },
                  focused && styles.labelFocused,
                ]}
              >
                {label}
              </Text>
            </AnimatedPressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    paddingTop: spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: spacing.xxs,
  },
  label: {
    fontSize: 11,
  },
  labelFocused: {
    fontFamily: type.label.fontFamily,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    width: INDICATOR_WIDTH,
    height: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.activeNav,
  },
});
