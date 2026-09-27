import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AnimatedPressable, AnimatedScreen, Avatar, EmptyState, VerifiedBadge } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { timeAgo } from '../../lib/date';
import { colors, spacing, type } from '../../theme';
import type { Conversation } from '../../types';
import type { MessagesStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<MessagesStackParamList, 'ConversationsList'>;

export function ConversationsListScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user, getUserById } = useAuth();
  const {
    getConversationsForSearcher,
    getConversationsForBusiness,
    getMyBusiness,
    getBusinessById,
    getLastMessage,
    isTyping,
  } = useAppData();

  if (!user) return null;

  const isBusinessOwner = user.userType === 'business_owner';
  const myBusiness = isBusinessOwner ? getMyBusiness(user.id) : undefined;
  const conversations: Conversation[] = isBusinessOwner
    ? myBusiness
      ? getConversationsForBusiness(myBusiness.id)
      : []
    : getConversationsForSearcher(user.id);

  function renderRow({ item }: { item: Conversation }) {
    const business = getBusinessById(item.businessId);
    const counterpartName = isBusinessOwner
      ? getUserById(item.searcherUserId)?.name ?? 'Searcher'
      : business?.name ?? 'Business';
    const lastMessage = getLastMessage(item.id);
    const typing = isTyping(item.id);

    return (
      <AnimatedPressable
        onPress={() => navigation.navigate('Thread', { conversationId: item.id })}
        accessibilityLabel={`Conversation with ${counterpartName}`}
        style={styles.row}
      >
        <Avatar name={counterpartName} isBusiness={!isBusinessOwner} size={48} />
        <View style={styles.rowBody}>
          <View style={styles.rowTop}>
            <Text style={[type.bodyMedium, styles.name]} numberOfLines={1}>
              {counterpartName}
            </Text>
            {business?.verified && !isBusinessOwner && <VerifiedBadge compact />}
            {lastMessage && (
              <Text style={[type.caption, styles.time]}>{timeAgo(lastMessage.createdAt)}</Text>
            )}
          </View>
          <Text style={[type.body, styles.preview]} numberOfLines={1}>
            {typing ? 'Typing…' : lastMessage?.text ?? 'Say hello 👋'}
          </Text>
        </View>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <Text style={[type.h1, styles.title]}>Messages</Text>
      <FlatList
        data={conversations}
        keyExtractor={(c) => c.id}
        renderItem={renderRow}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <EmptyState
            pinnPose="wave"
            title={isBusinessOwner ? "You're ready!" : 'No conversations yet'}
            message={
              isBusinessOwner
                ? 'New customer enquiries will appear here as soon as a searcher messages your business.'
                : 'Message a business from its profile to start a conversation.'
            }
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  rowBody: {
    flex: 1,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  name: {
    color: colors.textPrimary,
    flexShrink: 1,
  },
  time: {
    marginLeft: 'auto',
    color: colors.textSecondary,
  },
  preview: {
    color: colors.textSecondary,
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
  },
});
