import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { colors, type } from '../theme';

interface StarRatingProps {
  rating: number;
  size?: number;
  showValue?: boolean;
  reviewCount?: number;
  color?: string;
}

// Rating is always paired with the numeric value / count as text — gold
// stars alone don't meet WCAG contrast on white, and a screen reader needs
// the number anyway.
export function StarRating({ rating, size = 14, showValue = true, reviewCount, color }: StarRatingProps) {
  const stars = [1, 2, 3, 4, 5];
  const starColor = color ?? colors.ratingStar;

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`Rated ${rating.toFixed(1)} out of 5${
        reviewCount != null ? ` from ${reviewCount} review${reviewCount === 1 ? '' : 's'}` : ''
      }`}
    >
      <View style={styles.stars}>
        {stars.map((s) => {
          const filled = s <= Math.round(rating);
          return (
            <Ionicons
              key={s}
              name={filled ? 'star' : 'star-outline'}
              size={size}
              color={starColor}
              style={{ marginRight: 1 }}
            />
          );
        })}
      </View>
      {showValue && (
        <Text style={[type.label, styles.value]}>
          {rating > 0 ? rating.toFixed(1) : 'New'}
          {reviewCount != null ? ` (${reviewCount})` : ''}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stars: {
    flexDirection: 'row',
    marginRight: 6,
  },
  value: {
    color: colors.textSecondary,
  },
});
