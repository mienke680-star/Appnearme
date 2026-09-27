import React from 'react';
import { Modal, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, Button } from '../../components';
import { colors, radius, spacing, type } from '../../theme';
import type { SearchFilters, SortOption } from '../../types';

const SORT_OPTIONS: { value: SortOption; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'rating', label: 'Highest rated', icon: 'star' },
  { value: 'reviews', label: 'Most reviewed', icon: 'chatbubbles' },
  { value: 'nearest', label: 'Nearest', icon: 'navigate' },
];

interface FilterSortSheetProps {
  visible: boolean;
  onClose: () => void;
  filters: SearchFilters;
  onChange: (patch: Partial<SearchFilters>) => void;
  areas: readonly string[];
}

export function FilterSortSheet({ visible, onClose, filters, onChange, areas }: FilterSortSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <AnimatedPressable
        onPress={onClose}
        scaleTo={1}
        style={styles.backdrop}
        accessibilityLabel="Close filters"
      >
        <View />
      </AnimatedPressable>
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.handle} />
        <Text style={[type.h2, styles.title]}>Sort & filter</Text>

        <Text style={[type.label, styles.sectionLabel]}>Sort by</Text>
        <View style={styles.optionList}>
          {SORT_OPTIONS.map((opt) => {
            const selected = filters.sort === opt.value;
            return (
              <AnimatedPressable
                key={opt.value}
                onPress={() => onChange({ sort: opt.value })}
                scaleTo={0.98}
                accessibilityRole="button"
                accessibilityLabel={opt.label}
                accessibilityState={{ selected }}
                style={[styles.optionRow, selected && styles.optionRowSelected]}
              >
                <Ionicons
                  name={opt.icon}
                  size={18}
                  color={selected ? colors.brandDark : colors.textSecondary}
                />
                <Text
                  style={[type.bodyMedium, styles.optionLabel, selected && styles.optionLabelSelected]}
                >
                  {opt.label}
                </Text>
                {selected && <Ionicons name="checkmark" size={18} color={colors.brandDark} />}
              </AnimatedPressable>
            );
          })}
        </View>

        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={type.bodyMedium}>Verified only</Text>
            <Text style={[type.caption, styles.toggleHint]}>
              Only show businesses with a verified badge
            </Text>
          </View>
          <Switch
            value={filters.verifiedOnly}
            onValueChange={(v) => onChange({ verifiedOnly: v })}
            trackColor={{ true: colors.activeNav, false: colors.border }}
            thumbColor={colors.white}
            accessibilityLabel="Verified only"
          />
        </View>

        <Text style={[type.label, styles.sectionLabel]}>Area</Text>
        <View style={styles.areaWrap}>
          <AnimatedPressable
            onPress={() => onChange({ area: 'All' })}
            scaleTo={0.95}
            accessibilityLabel="All areas"
            accessibilityState={{ selected: filters.area === 'All' }}
            style={[styles.areaChip, filters.area === 'All' && styles.areaChipSelected]}
          >
            <Text
              style={[type.label, filters.area === 'All' ? styles.areaLabelSelected : styles.areaLabel]}
            >
              All areas
            </Text>
          </AnimatedPressable>
          {areas.map((area) => {
            const selected = filters.area === area;
            return (
              <AnimatedPressable
                key={area}
                onPress={() => onChange({ area })}
                scaleTo={0.95}
                accessibilityLabel={area}
                accessibilityState={{ selected }}
                style={[styles.areaChip, selected && styles.areaChipSelected]}
              >
                <Text style={[type.label, selected ? styles.areaLabelSelected : styles.areaLabel]}>
                  {area}
                </Text>
              </AnimatedPressable>
            );
          })}
        </View>

        <Button label="Show results" onPress={onClose} size="lg" fullWidth style={styles.apply} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(32, 36, 32, 0.4)',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  sectionLabel: {
    color: colors.textSecondary,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  optionList: {
    gap: spacing.xs,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionRowSelected: {
    borderColor: colors.activeNav,
    backgroundColor: colors.successBg,
  },
  optionLabel: {
    flex: 1,
    color: colors.textPrimary,
  },
  optionLabelSelected: {
    color: colors.brandDark,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
  },
  toggleHint: {
    color: colors.textSecondary,
    marginTop: 1,
  },
  areaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  areaChip: {
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  areaChipSelected: {
    backgroundColor: colors.activeNav,
    borderColor: colors.activeNav,
  },
  areaLabel: {
    color: colors.textPrimary,
  },
  areaLabelSelected: {
    color: colors.textOnAccent,
  },
  apply: {
    marginTop: spacing.lg,
  },
});
