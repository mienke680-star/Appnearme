import React, { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, Button, TextField } from '../../components';
import { colors, radius, spacing, type } from '../../theme';

interface WriteReviewSheetProps {
  visible: boolean;
  businessName: string;
  onClose: () => void;
  onSubmit: (rating: 1 | 2 | 3 | 4 | 5, text: string) => void;
}

export function WriteReviewSheet({ visible, businessName, onClose, onSubmit }: WriteReviewSheetProps) {
  const insets = useSafeAreaInsets();
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [text, setText] = useState('');

  function handleSubmit() {
    if (!text.trim()) return;
    onSubmit(rating, text);
    setText('');
    setRating(5);
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <AnimatedPressable onPress={onClose} scaleTo={1} style={styles.backdrop} accessibilityLabel="Close">
        <View />
      </AnimatedPressable>
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.handle} />
        <Text style={[type.h2, styles.title]}>Review {businessName}</Text>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((s) => (
            <AnimatedPressable
              key={s}
              onPress={() => setRating(s as 1 | 2 | 3 | 4 | 5)}
              scaleTo={0.85}
              accessibilityLabel={`${s} star${s === 1 ? '' : 's'}`}
              style={styles.starButton}
            >
              <Ionicons
                name={s <= rating ? 'star' : 'star-outline'}
                size={32}
                color={colors.ratingStar}
              />
            </AnimatedPressable>
          ))}
        </View>

        <TextField
          label="Your review"
          value={text}
          onChangeText={setText}
          placeholder="Share details of your experience"
          multiline
          required
        />

        <Button label="Post review" onPress={handleSubmit} disabled={!text.trim()} size="lg" fullWidth />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 58, 61, 0.4)',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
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
    marginBottom: spacing.md,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  starButton: {
    padding: spacing.xxs,
  },
});
