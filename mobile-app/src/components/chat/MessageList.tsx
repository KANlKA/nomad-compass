import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { MessageBubble } from './MessageBubble';
import { Avatar } from '../common/Avatar';

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text?: string;
  type: 'text' | 'image' | 'location' | 'activity_invite' | 'proposal';
  imageUrl?: string;
  location?: {
    latitude: number;
    longitude: number;
    name: string;
  };
  metadata?: any;
  isRead: boolean;
  isDeleted: boolean;
  createdAt: string;
  sender?: {
    displayName: string;
    avatarUrl?: string;
  };
}

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
  otherUser: {
    id: string;
    displayName: string;
    avatarUrl?: string;
    vanVerified: boolean;
  };
  loading?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
  onRetry?: () => void;
  onImagePress?: (url: string) => void;
  onLocationPress?: (latitude: number, longitude: number) => void;
  onActivityPress?: (activityId: string) => void;
  onProposalPress?: (proposalId: string) => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  currentUserId,
  otherUser,
  loading = false,
  onLoadMore,
  hasMore = false,
  onRetry,
  onImagePress,
  onLocationPress,
  onActivityPress,
  onProposalPress,
}) => {
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {};
    
    messages.forEach((message) => {
      const date = new Date(message.createdAt).toLocaleDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });
    
    return groups;
  };

  const renderDateHeader = (date: string) => {
    const today = new Date().toLocaleDateString();
    const yesterday = new Date(Date.now() - 86400000).toLocaleDateString();
    
    let displayDate = date;
    if (date === today) {
      displayDate = 'Today';
    } else if (date === yesterday) {
      displayDate = 'Yesterday';
    }
    
    return (
      <View style={styles.dateHeaderContainer}>
        <View style={styles.dateHeaderLine} />
        <Text style={styles.dateHeaderText}>{displayDate}</Text>
        <View style={styles.dateHeaderLine} />
      </View>
    );
  };

  const renderTypingIndicator = () => (
    <View style={styles.typingContainer}>
      <Avatar
        source={otherUser.avatarUrl}
        name={otherUser.displayName}
        size="xs"
        verified={otherUser.vanVerified}
      />
      <View style={styles.typingBubble}>
        <View style={styles.typingDots}>
          <View style={[styles.typingDot, styles.typingDot1]} />
          <View style={[styles.typingDot, styles.typingDot2]} />
          <View style={[styles.typingDot, styles.typingDot3]} />
        </View>
      </View>
    </View>
  );

  const renderFooter = () => {
    if (loading) {
      return (
        <View style={styles.footerContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      );
    }
    
    if (hasMore) {
      return (
        <TouchableOpacity style={styles.loadMoreButton} onPress={onLoadMore}>
          <Text style={styles.loadMoreText}>Load earlier messages</Text>
        </TouchableOpacity>
      );
    }
    
    return null;
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyAvatar}>
        <Avatar
          source={otherUser.avatarUrl}
          name={otherUser.displayName}
          size="xl"
          verified={otherUser.vanVerified}
        />
      </View>
      <Text style={styles.emptyTitle}>
        You matched with {otherUser.displayName}
      </Text>
      <Text style={styles.emptySubtitle}>
        Send a message to start the conversation!
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: Message }) => (
    <MessageBubble
      message={item}
      isOwnMessage={item.senderId === currentUserId}
      onImagePress={onImagePress}
      onLocationPress={onLocationPress}
      onActivityPress={onActivityPress}
      onProposalPress={onProposalPress}
    />
  );

  const messageGroups = groupMessagesByDate(messages);
  const flattenedData: { type: 'date' | 'message'; data: any }[] = [];

  Object.entries(messageGroups).forEach(([date, groupMessages]) => {
    flattenedData.push({ type: 'date', data: date });
    groupMessages.forEach((message) => {
      flattenedData.push({ type: 'message', data: message });
    });
  });

  return (
    <FlatList
      ref={flatListRef}
      data={flattenedData}
      keyExtractor={(item, index) => 
        item.type === 'date' ? `date-${item.data}` : item.data.id
      }
      renderItem={({ item }) => {
        if (item.type === 'date') {
          return renderDateHeader(item.data);
        }
        return renderItem({ item: item.data });
      }}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.5}
      ListFooterComponent={renderFooter}
      ListEmptyComponent={renderEmpty}
      inverted={false}
    />
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    flexGrow: 1,
    paddingVertical: spacing.md,
  },
  dateHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.lg,
  },
  dateHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dateHeaderText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginHorizontal: spacing.md,
  },
  footerContainer: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  loadMoreButton: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  emptyAvatar: {
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  typingBubble: {
    marginLeft: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textSecondary,
    marginHorizontal: 2,
  },
  typingDot1: {
    opacity: 0.6,
  },
  typingDot2: {
    opacity: 0.8,
  },
  typingDot3: {
    opacity: 1,
  },
});