import { Match } from './match';

// ============================================
// CHAT TYPES
// ============================================

export type MessageType = 'text' | 'image' | 'location' | 'activity_invite' | 'proposal';

// ============================================
// INTERFACES
// ============================================

export interface Conversation {
  id: string;
  user1Id: string;
  user2Id: string;
  matchId?: string;
  
  // Last message info
  lastMessageText?: string;
  lastMessageAt?: string;
  lastMessageSenderId?: string;
  
  // Unread counts
  user1UnreadCount: number;
  user2UnreadCount: number;
  
  // Status
  isActive: boolean;
  archivedByUser1: boolean;
  archivedByUser2: boolean;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Populated fields
  user1?: ChatUser;
  user2?: ChatUser;
  match?: Match;
  otherUser?: ChatUser;
  unreadCount?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  
  // Message content
  text?: string;
  type: MessageType;
  
  // Media attachments
  imageUrl?: string;
  location?: {
    latitude: number;
    longitude: number;
    name: string;
  };
  
  // References
  referencedActivityId?: string;
  referencedRequestId?: string;
  referencedProposalId?: string;
  
  // Status
  isRead: boolean;
  readAt?: string;
  
  // Safety
  flaggedByAI: boolean;
  flaggedReason?: string;
  
  // Deletion
  isDeleted: boolean;
  deletedAt?: string;
  deletedBy?: string;
  
  // Timestamps
  createdAt: string;
  
  // Populated fields
  sender?: {
    displayName: string;
    avatarUrl?: string;
  };
}

export interface ChatUser {
  id: string;
  displayName: string;
  avatarUrl?: string;
  vanVerified: boolean;
  currentLocationName?: string;
}

export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  createdAt: string;
  
  // Populated fields
  user?: {
    displayName: string;
    avatarUrl?: string;
  };
}

// ============================================
// DTOs (Data Transfer Objects)
// ============================================

export interface SendMessageDTO {
  conversationId: string;
  senderId: string;
  text: string;
  type?: MessageType;
  imageUrl?: string;
  location?: {
    latitude: number;
    longitude: number;
    name: string;
  };
  referencedActivityId?: string;
  referencedRequestId?: string;
  referencedProposalId?: string;
}

export interface CreateConversationDTO {
  user1Id: string;
  user2Id: string;
  matchId?: string;
}

export interface AddReactionDTO {
  messageId: string;
  userId: string;
  emoji: string;
}

// ============================================
// RESPONSES
// ============================================

export interface ConversationsResponse {
  conversations: Conversation[];
  totalUnread: number;
}

export interface MessagesResponse {
  messages: Message[];
  hasMore: boolean;
  nextCursor?: string;
}

export interface TypingIndicator {
  conversationId: string;
  userId: string;
  isTyping: boolean;
}

// ============================================
// EVENTS
// ============================================

export interface ChatEvent {
  type: 'message' | 'typing' | 'read' | 'reaction';
  conversationId: string;
  userId: string;
  timestamp: string;
  data: any;
}

// ============================================
// FILTERS
// ============================================

export interface MessageSearchFilters {
  query: string;
  fromDate?: string;
  toDate?: string;
  senderId?: string;
  messageType?: MessageType[];
}