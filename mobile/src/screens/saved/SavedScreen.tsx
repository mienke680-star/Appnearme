import React from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AnimatedScreen, BusinessCard, EmptyState } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { spacing, colors, type } from '../../theme';
import type { SavedStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<SavedStackParamList, 'Saved'>;

// Saved is its own top-level tab per the brief's personal nav (Home / Explore
// / Post / Saved / Profile), promoted out of Profile for discoverability.
// Collections (brief section 19) aren't built yet — this is the flat list.
export function SavedScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { getSavedBusinesses, getPhotos, toggleSaved, isSaved } = useAppData();

  if (!user) return null;
  const saved = getSavedBusinesses(user.id);

  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <Text style={[type.h1, styles.title]}>Saved</Text>
      <FlatList
        data={saved}
        keyExtractor={(b) => b.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => (
          <BusinessCard
            business={item}
            photoUrl={getPhotos(item.id)[0]?.url}
            index={index}
            onPress={() => navigation.navigate('BusinessProfile', { businessId: item.id })}
            isSaved={isSaved(user.id, item.id)}
            onToggleSave={() => toggleSaved(user.id, item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title="Nothing saved yet"
            message="Tap the heart on a business, product or service you want to find again."
            actionLabel="Explore Nearby"
            onAction={() => navigation.getParent()?.navigate('SearchTab')}
          />
        }
      />
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.textPrimary,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
});
