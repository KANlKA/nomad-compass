import { supabase } from '../supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface Conversation {
  id: string;
  userId: string;
  otherUser: {
    id: string;
    displayName: string;
    avatarUrl?: string;
    vanVerified: boolean;
  };
  lastMessage?: {
    text: string;
    senderId: string;
    createdAt: string;
  };
  unreadCount: number;
  matchId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text?: string;
  type: 'text' | 'image' | 'location' | 'activity_invite';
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
}

export class ChatAPI {
  private messageSubscriptions: Map<string, RealtimeChannel> = new Map();

  // Conversations
  async getConversations(userId: string): Promise<Conversation[]> {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          user1:profiles!user1_id(
            user_id,
            display_name,
            avatar_url,
            van_verified
          ),
          user2:profiles!user2_id(
            user_id,
            display_name,
            avatar_url,
            van_verified
          ),
          match:matches(*),
          messages(
            id,
            message_text,
            created_at,
            sender_id,
            is_read
          )
        `)
        .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
        .order('last_message_at', { ascending: false, nullsFirst: false });

      if (error) throw error;

      return (data || []).map(conv => {
        const isUser1 = conv.user1_id === userId;
        const otherUser = isUser1 ? conv.user2 : conv.user1;
        const lastMessage = conv.messages?.[0];
        const unreadCount = conv.messages?.filter((m: any) => 
          !m.is_read && m.sender_id !== userId
        ).length || 0;

        return {
          id: conv.id,
          userId,
          otherUser: {
            id: otherUser.user_id,
            displayName: otherUser.display_name,
            avatarUrl: otherUser.avatar_url,
            vanVerified: otherUser.van_verified,
          },
          lastMessage: lastMessage ? {
            text: lastMessage.message_text,
            senderId: lastMessage.sender_id,
            createdAt: lastMessage.created_at,
          } : undefined,
          unreadCount,
          matchId: conv.match_id,
          createdAt: conv.created_at,
          updatedAt: conv.updated_at,
        };
      });
    } catch (error) {
      console.error('Error fetching conversations:', error);
      throw error;
    }
  }

  async getConversation(conversationId: string, userId: string): Promise<Conversation> {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          user1:profiles!user1_id(
            user_id,
            display_name,
            avatar_url,
            van_verified
          ),
          user2:profiles!user2_id(
            user_id,
            display_name,
            avatar_url,
            van_verified
          ),
          match:matches(*)
        `)
        .eq('id', conversationId)
        .single();

      if (error) throw error;

      const isUser1 = data.user1_id === userId;
      const otherUser = isUser1 ? data.user2 : data.user1;

      return {
        id: data.id,
        userId,
        otherUser: {
          id: otherUser.user_id,
          displayName: otherUser.display_name,
          avatarUrl: otherUser.avatar_url,
          vanVerified: otherUser.van_verified,
        },
        matchId: data.match_id,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        unreadCount: 0,
      };
    } catch (error) {
      console.error('Error fetching conversation:', error);
      throw error;
    }
  }

  async createConversation(userId: string, otherUserId: string, matchId?: string): Promise<Conversation> {
    try {
      // Check if conversation already exists
      const { data: existing } = await supabase
        .from('conversations')
        .select('*')
        .or(
          `and(user1_id.eq.${userId},user2_id.eq.${otherUserId}),` +
          `and(user1_id.eq.${otherUserId},user2_id.eq.${userId})`
        )
        .single();

      if (existing) {
        return this.getConversation(existing.id, userId);
      }

      // Create new conversation
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          user1_id: userId,
          user2_id: otherUserId,
          match_id: matchId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      return this.getConversation(data.id, userId);
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  }

  // Messages
  async getMessages(conversationId: string): Promise<Message[]> {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;

      return (data || []).map(msg => this.mapMessage(msg));
    } catch (error) {
      console.error('Error fetching messages:', error);
      throw error;
    }
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    text: string,
    type: 'text' | 'image' | 'location' | 'activity_invite' = 'text',
    metadata?: any
  ): Promise<Message> {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: senderId,
          message_text: text,
          message_type: type,
          ...metadata,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Update conversation's last message
      await supabase
        .from('conversations')
        .update({
          last_message_text: text,
          last_message_at: new Date().toISOString(),
          last_message_sender_id: senderId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', conversationId);

      // Get conversation to identify the other user
      const { data: conversation } = await supabase
        .from('conversations')
        .select('user1_id, user2_id')
        .eq('id', conversationId)
        .single();

      if (!conversation) {
        throw new Error('Conversation not found');
      }

      const otherUserId = conversation.user1_id === senderId 
        ? conversation.user2_id 
        : conversation.user1_id;

      // Increment unread count for the other user
      await supabase.rpc('increment_unread_count', {
        conv_id: conversationId,
        user_id: otherUserId,
      });

      return this.mapMessage(data);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async markAsRead(conversationId: string, userId: string): Promise<void> {
    try {
      // Mark all messages from the other user as read
      const { error } = await supabase
        .from('messages')
        .update({
          is_read: true,
          read_at: new Date().toISOString(),
        })
        .eq('conversation_id', conversationId)
        .neq('sender_id', userId)
        .eq('is_read', false);

      if (error) throw error;

      // Reset unread count for this user
      await supabase
        .from('conversations')
        .update({
          [`user${userId}_unread_count`]: 0,
        })
        .eq('id', conversationId);
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }

  async deleteMessage(messageId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('messages')
        .update({
          is_deleted: true,
          deleted_at: new Date().toISOString(),
          deleted_by: userId,
        })
        .eq('id', messageId)
        .eq('sender_id', userId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  }

  // Realtime subscriptions
  subscribeToMessages(conversationId: string, callback: (message: Message) => void): () => void {
    // Remove existing subscription if any
    if (this.messageSubscriptions.has(conversationId)) {
      this.messageSubscriptions.get(conversationId)?.unsubscribe();
    }

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          callback(this.mapMessage(payload.new));
        }
      )
      .subscribe();

    this.messageSubscriptions.set(conversationId, channel);

    // Return unsubscribe function
    return () => {
      channel.unsubscribe();
      this.messageSubscriptions.delete(conversationId);
    };
  }

  subscribeToTyping(conversationId: string, userId: string, callback: (isTyping: boolean) => void): () => void {
    const channel = supabase
      .channel(`typing:${conversationId}`)
      .on(
        'broadcast',
        { event: 'typing' },
        (payload) => {
          if (payload.payload.userId !== userId) {
            callback(payload.payload.isTyping);
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }

  async sendTypingIndicator(conversationId: string, userId: string, isTyping: boolean): Promise<void> {
    await supabase
      .channel(`typing:${conversationId}`)
      .send({
        type: 'broadcast',
        event: 'typing',
        payload: { userId, isTyping },
      });
  }

  // Search
  async searchMessages(conversationId: string, query: string): Promise<Message[]> {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('is_deleted', false)
        .ilike('message_text', `%${query}%`)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return (data || []).map(msg => this.mapMessage(msg));
    } catch (error) {
      console.error('Error searching messages:', error);
      throw error;
    }
  }

  private mapMessage(data: any): Message {
    return {
      id: data.id,
      conversationId: data.conversation_id,
      senderId: data.sender_id,
      text: data.message_text,
      type: data.message_type,
      imageUrl: data.image_url,
      location: data.location ? {
        latitude: data.location.coordinates[1],
        longitude: data.location.coordinates[0],
        name: data.location_name,
      } : undefined,
      metadata: {
        activityId: data.referenced_activity_id,
        requestId: data.referenced_request_id,
      },
      isRead: data.is_read,
      isDeleted: data.is_deleted,
      createdAt: data.created_at,
    };
  }

  // Cleanup
  unsubscribeAll(): void {
    this.messageSubscriptions.forEach((channel) => {
      channel.unsubscribe();
    });
    this.messageSubscriptions.clear();
  }
}

export const chatAPI = new ChatAPI();
