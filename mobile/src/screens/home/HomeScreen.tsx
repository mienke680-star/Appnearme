import React, { useState } from 'react';
import { FlatList, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, AnimatedScreen, BusinessCard, Chip, ComingSoon, EmptyState } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../data/mockData';
import { useNearbyLocation } from '../../hooks/useNearbyLocation';
import { colors, radius, spacing, type } from '../../theme';
import type { HomeStackParamList, MainTabParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'> & {
  navigation: CompositeNavigationProp<
    NativeStackNavigationProp<HomeStackParamList, 'Home'>,
    BottomTabNavigationProp<MainTabParamList>
  >;
};

const CARD_WIDTH = 240;

export function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { searchBusinesses, getPhotos } = useAppData();
  const location = useNearbyLocation();
  const [askPinnVisible, setAskPinnVisible] = useState(false);

  const popular = searchBusinesses(
    { query: '', category: 'All', sort: 'rating', verifiedOnly: false, area: 'All' },
    location.coords,
  ).slice(0, 8);

  function openExplore(initialCategory?: string) {
    navigation.getParent<BottomTabNavigationProp<MainTabParamList>>()?.navigate('SearchTab', {
      screen: 'Search',
      params: initialCategory ? { initialCategory } : undefined,
    } as never);
  }

  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[type.body, styles.area]}>Cape Town</Text>
        <Text style={[type.display, styles.greeting]}>
          {user ? `Hi ${user.name.split(' ')[0]}` : 'Hi there'}
        </Text>

        <AnimatedPressable
          onPress={() => openExplore()}
          scaleTo={0.98}
          accessibilityLabel="Search — what do you need nearby?"
          style={styles.searchBar}
        >
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <Text style={[type.body, styles.searchPlaceholder]}>What do you need nearby?</Text>
        </AnimatedPressable>

        <AnimatedPressable
          onPress={() => setAskPinnVisible(true)}
          scaleTo={0.98}
          accessibilityLabel="Ask Pinn"
          style={styles.askPinnRow}
        >
          <View style={styles.askPinnBadge}>
            <Ionicons name="location" size={14} color={colors.textOnAccent} />
          </View>
          <Text style={[type.bodyMedium, styles.askPinnText]}>Ask Pinn</Text>
          <Text style={[type.caption, styles.askPinnHint]} numberOfLines={1}>
            Tell me what you need…
          </Text>
        </AnimatedPressable>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORIES}
          keyExtractor={(c) => c}
          contentContainerStyle={styles.chipListContent}
          renderItem={({ item }) => <Chip label={item} onPress={() => openExplore(item)} />}
          style={styles.chipRow}
        />

        <Text style={[type.h2, styles.sectionTitle]}>Popular near you</Text>
        {popular.length === 0 ? (
          <EmptyState
            icon="storefront-outline"
            title="No businesses live yet"
            message="Check back soon, or browse Explore to see everything nearby."
          />
        ) : (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={popular}
            keyExtractor={(b) => b.id}
            contentContainerStyle={styles.popularListContent}
            renderItem={({ item, index }) => (
              <View style={styles.cardWrap}>
                <BusinessCard
                  business={item}
                  photoUrl={getPhotos(item.id)[0]?.url}
                  index={index}
                  onPress={() => navigation.navigate('BusinessProfile', { businessId: item.id })}
                />
              </View>
            )}
          />
        )}
      </ScrollView>

      <Modal visible={askPinnVisible} animationType="fade" transparent onRequestClose={() => setAskPinnVisible(false)}>
        <AnimatedPressable
          onPress={() => setAskPinnVisible(false)}
          scaleTo={1}
          style={styles.modalBackdrop}
          accessibilityLabel="Close"
        >
          <View style={styles.modalCard}>
            <ComingSoon
              title="Ask Pinn"
              pinnSays="Soon you'll be able to just tell me what you need — like “my geyser is leaking” — and I'll find the right help nearby."
              detail="For now, use search to browse by name, category or area."
            />
          </View>
        </AnimatedPressable>
      </Modal>
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  area: {
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  greeting: {
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.backgroundMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.sm,
  },
  searchPlaceholder: {
    color: colors.textSecondary,
  },
  askPinnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },
  askPinnBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.activeNav,
    alignItems: 'center',
    justifyContent: 'center',
  },
  askPinnText: {
    color: colors.textPrimary,
  },
  askPinnHint: {
    flex: 1,
    color: colors.textSecondary,
  },
  chipRow: {
    marginBottom: spacing.lg,
  },
  chipListContent: {
    paddingRight: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  popularListContent: {
    paddingRight: spacing.lg,
  },
  cardWrap: {
    width: CARD_WIDTH,
    marginRight: spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(32, 36, 32, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    width: '100%',
    maxWidth: 360,
  },
});
