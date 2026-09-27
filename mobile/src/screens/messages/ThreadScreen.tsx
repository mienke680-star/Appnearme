import React, { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable, AnimatedScreen, ScreenHeader, TypingDots } from '../../components';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { timeAgo } from '../../lib/date';
import { colors, radius, spacing, type } from '../../theme';
import type { Message } from '../../types';
import type { SharedDetailParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<SharedDetailParamList, 'Thread'>;

type Row = { kind: 'message'; message: Message } | { kind: 'typing' };

export function ThreadScreen({ route, navigation }: Props) {
  const { conversationId } = route.params;
  const insets = useSafeAreaInsets();
  const { user, getUserById } = useAuth();
  const { getMessages, sendMessage, isTyping, getBusinessById, getConversationById } = useAppData();
  const [draft, setDraft] = useState('');

  const messages = getMessages(conversationId);
  const typing = isTyping(conversationId);
  const conversation = getConversationById(conversationId);

  if (!user) return null;

  const isBusinessOwner = user.userType === 'business_owner';

  // Resolve who we're talking to straight from the conversation record so a
  // brand-new thread (no messages yet either way) still shows the right name.
  const counterpartName = conversation
    ? isBusinessOwner
      ? getUserById(conversation.searcherUserId)?.name ?? 'Searcher'
      : getBusinessById(conversation.businessId)?.name ?? 'Business'
    : isBusinessOwner
      ? 'Searcher'
      : 'Business';

  const rows: Row[] = useMemo(() => {
    const base: Row[] = [...messages].reverse().map((m) => ({ kind: 'message', message: m }));
    return typing ? [{ kind: 'typing' }, ...base] : base;
  }, [messages, typing]);

  function handleSend() {
    if (!draft.trim() || !user) return;
    sendMessage(conversationId, user.id, isBusinessOwner, draft);
    setDraft('');
  }

  return (
    <AnimatedScreen>
      <ScreenHeader title={counterpartName} onBack={navigation.goBack} />
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={insets.top}
      >
        <FlatList
          data={rows}
          inverted
          keyExtractor={(row, i) => (row.kind === 'message' ? row.message.id : `typing-${i}`)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            if (item.kind === 'typing') {
              return (
                <View style={styles.bubbleRow}>
                  <TypingDots />
                </View>
              );
            }
            const mine = item.message.senderIsBusiness === isBusinessOwner;
            return (
              <View style={[styles.bubbleRow, mine && styles.bubbleRowMine]}>
                <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
                  <Text style={[type.body, mine ? styles.bubbleTextMine : styles.bubbleTextTheirs]}>
                    {item.message.text}
                  </Text>
                </View>
                <Text style={[type.caption, styles.timestamp, mine && styles.timestampMine]}>
                  {timeAgo(item.message.createdAt)}
                </Text>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={[type.body, styles.emptyText]}>
                Say hello — {counterpartName === 'Searcher' ? 'this searcher' : counterpartName} will
                usually reply soon.
              </Text>
            </View>
          }
        />

        <View style={[styles.inputRow, { paddingBottom: insets.bottom + spacing.xs }]}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Type a message"
            placeholderTextColor={colors.textSecondary}
            style={[type.body, styles.input]}
            multiline
            accessibilityLabel="Message text"
          />
          <AnimatedPressable
            onPress={handleSend}
            disabled={!draft.trim()}
            accessibilityLabel="Send message"
            style={[styles.sendButton, !draft.trim() && styles.sendButtonDisabled]}
          >
            <Ionicons name="send" size={18} color={colors.white} />
          </AnimatedPressable>
        </View>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  bubbleRow: {
    marginBottom: spacing.sm,
    maxWidth: '82%',
    alignSelf: 'flex-start',
  },
  bubbleRowMine: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  bubble: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
  },
  bubbleTheirs: {
    backgroundColor: colors.backgroundMuted,
    borderBottomLeftRadius: radius.sm,
  },
  bubbleMine: {
    backgroundColor: colors.brandDark,
    borderBottomRightRadius: radius.sm,
  },
  bubbleTextTheirs: {
    color: colors.textPrimary,
  },
  bubbleTextMine: {
    color: colors.white,
  },
  timestamp: {
    color: colors.textSecondary,
    marginTop: 2,
    marginLeft: spacing.xxs,
  },
  timestampMine: {
    marginLeft: 0,
    marginRight: spacing.xxs,
  },
  emptyWrap: {
    paddingVertical: spacing.xl,
  },
  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    backgroundColor: colors.backgroundMuted,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    color: colors.textPrimary,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brandDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
});
