import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, AnimatedScreen, Button, Chip, ScreenHeader, TextField } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../data/mockData';
import { colors, radius, spacing, type } from '../../theme';
import type { BusinessCategory } from '../../types';
import type { OnboardingStackParamList } from '../../navigation/types';
import { OnboardingProgress } from './OnboardingProgress';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'ListingDetails'>;

let photoSeedCounter = 0;
function nextPlaceholderPhoto(businessId: string) {
  photoSeedCounter += 1;
  return `https://picsum.photos/seed/nearby-owner-${businessId}-${photoSeedCounter}/800/600`;
}

export function ListingDetailsScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const mode = route.params?.mode ?? 'onboarding';
  const { user } = useAuth();
  const { getMyBusiness, getPhotos, updateListingDetails, setBusinessPhotos, areas } = useAppData();

  const business = user ? getMyBusiness(user.id) : undefined;

  const [name, setName] = useState(business?.name ?? '');
  const [category, setCategory] = useState<BusinessCategory>(business?.category ?? CATEGORIES[0]);
  const [description, setDescription] = useState(business?.description ?? '');
  const [website, setWebsite] = useState(business?.website ?? '');
  const [phone, setPhone] = useState(business?.phone ?? '');
  const [selectedAreas, setSelectedAreas] = useState<string[]>(business?.areas ?? []);
  const [photos, setPhotos] = useState<string[]>(() => (business ? getPhotos(business.id).map((p) => p.url) : []));

  if (!business) return null;

  const isValid = name.trim().length > 1 && phone.trim().length > 6 && selectedAreas.length > 0;

  function toggleArea(area: string) {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area],
    );
  }

  function handleSave() {
    if (!isValid || !business) return;
    updateListingDetails(business.id, {
      name: name.trim(),
      category,
      description: description.trim(),
      website: website.trim() || undefined,
      phone: phone.trim(),
      areas: selectedAreas,
    });
    setBusinessPhotos(business.id, photos);

    if (mode === 'edit') {
      navigation.goBack();
    } else {
      navigation.navigate('SubscriptionPlan');
    }
  }

  return (
    <AnimatedScreen style={{ paddingTop: mode === 'edit' ? 0 : insets.top }}>
      {mode === 'edit' ? (
        <ScreenHeader title="Edit listing" onBack={navigation.goBack} />
      ) : (
        <OnboardingProgress step={2} />
      )}
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {mode === 'onboarding' && (
          <>
            <Text style={[type.h1, styles.title]}>Tell us about your business</Text>
            <Text style={[type.body, styles.subtitle]}>
              This is what searchers will see on your listing.
            </Text>
          </>
        )}

        <Text style={[type.label, styles.sectionLabel]}>Photo & service gallery</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
          {photos.map((url, i) => (
            <View key={url + i} style={styles.photoTile}>
              <Image source={{ uri: url }} style={styles.photoImage} />
              <AnimatedPressable
                onPress={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                accessibilityLabel="Remove photo"
                style={styles.removePhotoButton}
              >
                <Ionicons name="close" size={14} color={colors.white} />
              </AnimatedPressable>
            </View>
          ))}
          <AnimatedPressable
            onPress={() => setPhotos((prev) => [...prev, nextPlaceholderPhoto(business.id)])}
            accessibilityLabel="Add photo"
            style={styles.addPhotoTile}
          >
            <Ionicons name="add" size={22} color={colors.brandDark} />
            <Text style={[type.caption, { color: colors.brandDark }]}>Add photo</Text>
          </AnimatedPressable>
        </ScrollView>

        <TextField label="Business name" value={name} onChangeText={setName} placeholder="e.g. Atlantic Plumbing" required />

        <Text style={[type.label, styles.sectionLabel]}>Category</Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>

        <TextField
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="What do you do, and what makes your business worth choosing?"
          multiline
        />
        <TextField
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          placeholder="+27 82 123 4567"
          keyboardType="phone-pad"
          required
        />
        <TextField
          label="Website (optional)"
          value={website}
          onChangeText={setWebsite}
          placeholder="https://yourbusiness.co.za"
          keyboardType="url"
        />

        <Text style={[type.label, styles.sectionLabel]}>Areas served</Text>
        <View style={styles.chipWrap}>
          {areas.map((area) => (
            <Chip key={area} label={area} selected={selectedAreas.includes(area)} onPress={() => toggleArea(area)} />
          ))}
        </View>
        {selectedAreas.length === 0 && (
          <Text style={[type.caption, styles.helperError]}>Select at least one area.</Text>
        )}

        <Button
          label={mode === 'edit' ? 'Save changes' : 'Continue'}
          onPress={handleSave}
          disabled={!isValid}
          size="lg"
          fullWidth
          style={styles.saveButton}
        />
      </ScrollView>
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  title: {
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    marginTop: spacing.xs,
  },
  photoRow: {
    marginBottom: spacing.md,
  },
  photoTile: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    marginRight: spacing.xs,
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  removePhotoButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(32, 36, 32, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoTile: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  helperError: {
    color: colors.danger,
    marginTop: -spacing.xs,
    marginBottom: spacing.sm,
  },
  saveButton: {
    marginTop: spacing.md,
  },
});
