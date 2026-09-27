import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, AnimatedScreen, BusinessCard, Chip, EmptyState } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../data/mockData';
import { useNearbyLocation } from '../../hooks/useNearbyLocation';
import { colors, radius, spacing, type } from '../../theme';
import type { SearchFilters } from '../../types';
import type { SearchStackParamList } from '../../navigation/types';
import { FilterSortSheet } from './FilterSortSheet';

const CATEGORY_FILTER_OPTIONS: SearchFilters['category'][] = ['All', ...CATEGORIES];

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  category: 'All',
  sort: 'rating',
  verifiedOnly: false,
  area: 'All',
};

type Props = NativeStackScreenProps<SearchStackParamList, 'Search'>;

export function SearchScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { searchBusinesses, getPhotos, toggleSaved, isSaved, areas } = useAppData();
  const location = useNearbyLocation();

  const initialCategory = route.params?.initialCategory as SearchFilters['category'] | undefined;
  const [filters, setFilters] = useState<SearchFilters>(
    initialCategory ? { ...DEFAULT_FILTERS, category: initialCategory } : DEFAULT_FILTERS,
  );
  const [sheetVisible, setSheetVisible] = useState(false);

  const patchFilters = (patch: Partial<SearchFilters>) => setFilters((f) => ({ ...f, ...patch }));

  // Re-applies when Home sends a new category shortcut into an already-mounted
  // Explore tab (tab screens stay mounted across switches, so the useState
  // initializer above only fires once — this keeps a second tap live too).
  useEffect(() => {
    if (initialCategory) patchFilters({ category: initialCategory });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCategory]);

  const results = useMemo(
    () => searchBusinesses(filters, location.coords),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters, location.coords],
  );

  const activeFilterCount =
    (filters.verifiedOnly ? 1 : 0) + (filters.area !== 'All' ? 1 : 0) + (filters.sort !== 'rating' ? 1 : 0);

  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <View style={styles.header}>
        <Text style={[type.h1, styles.title]}>Find a business near you</Text>

        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={colors.textSecondary} />
            <TextInput
              value={filters.query}
              onChangeText={(query) => patchFilters({ query })}
              placeholder="Search by name, category or area"
              placeholderTextColor={colors.textSecondary}
              style={[type.body, styles.searchInput]}
              accessibilityLabel="Search businesses"
              returnKeyType="search"
            />
          </View>
          <AnimatedPressable
            onPress={() => setSheetVisible(true)}
            accessibilityLabel="Sort and filter"
            style={styles.filterButton}
          >
            <Ionicons name="options" size={20} color={colors.white} />
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </AnimatedPressable>
        </View>

        <View style={styles.chipRow}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={CATEGORY_FILTER_OPTIONS}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.chipListContent}
            renderItem={({ item }) => (
              <Chip
                label={item}
                selected={filters.category === item}
                onPress={() => patchFilters({ category: item })}
              />
            )}
          />
        </View>

        {location.status === 'undetermined' && (
          <View style={styles.locationBanner}>
            <Ionicons name="navigate-circle" size={20} color={colors.brandDark} />
            <Text style={[type.caption, styles.locationText]}>
              Enable location to sort by nearest and see distance to each business.
            </Text>
            <AnimatedPressable
              onPress={location.requestPermission}
              accessibilityLabel="Enable location"
              style={styles.locationButton}
            >
              <Text style={[type.label, { color: colors.brandDark }]}>Enable</Text>
            </AnimatedPressable>
          </View>
        )}
      </View>

      <FlatList
        data={results}
        keyExtractor={(b) => b.id}
        style={styles.resultsList}
        contentContainerStyle={styles.listContent}
        // Results lists here are small (a couple dozen businesses at most),
        // so render them all upfront rather than virtualizing — virtualized
        // rows would unmount/remount as they scroll in and out of the
        // window, re-triggering each card's entrance animation and causing
        // visible layout jitter for no real memory benefit at this size.
        initialNumToRender={24}
        windowSize={21}
        renderItem={({ item, index }) => {
          const photos = getPhotos(item.id);
          return (
            <BusinessCard
              business={item}
              photoUrl={photos[0]?.url}
              index={index}
              onPress={() => navigation.navigate('BusinessProfile', { businessId: item.id })}
              isSaved={user ? isSaved(user.id, item.id) : false}
              onToggleSave={user ? () => toggleSaved(user.id, item.id) : undefined}
            />
          );
        }}
        ListEmptyComponent={
          <EmptyState
            pinnPose="happy"
            title="Nothing that close yet"
            message={
              activeFilterCount > 0 || filters.query || filters.category !== 'All'
                ? 'Try a wider area, fewer filters, or a different category.'
                : 'No businesses yet in this area — check back soon or try a different area.'
            }
            actionLabel={activeFilterCount > 0 ? 'Reset filters' : undefined}
            onAction={activeFilterCount > 0 ? () => setFilters(DEFAULT_FILTERS) : undefined}
          />
        }
      />

      <FilterSortSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        filters={filters}
        onChange={patchFilters}
        areas={areas}
      />
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.backgroundMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
    color: colors.textPrimary,
  },
  filterButton: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.brandDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.activeNav,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  filterBadgeText: {
    fontSize: 10,
    fontFamily: type.label.fontFamily,
    color: colors.textOnAccent,
  },
  chipRow: {
    marginBottom: spacing.xs,
  },
  chipListContent: {
    paddingRight: spacing.lg,
  },
  locationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.backgroundMuted,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginTop: spacing.xs,
  },
  locationText: {
    flex: 1,
    color: colors.textSecondary,
  },
  locationButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  resultsList: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
});
