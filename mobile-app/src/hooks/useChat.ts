import { useState, useEffect } from 'react';
import { supabase } from '@/src/services/supabase';
import { useAuthStore } from '@/src/stores/authStore';

export const useChat = (conversationId?: string) => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [conversation, setConversation] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { session } = useAuthStore();

  useEffect(() => {
    if (session?.user?.id) {
      fetchConversations();
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (conversationId) {
      fetchMessages(conversationId);
      subscribeToMessages(conversationId);
      fetchConversationDetails(conversationId);
    }
  }, [conversationId]);

  const fetchConversations = async () => {
    if (!session?.user?.id) return;

    setLoading(true);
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
          last_message:messages(
            id,
            message_text,
            created_at,
            sender_id
          )
        `)
        .or(`user1_id.eq.${session.user.id},user2_id.eq.${session.user.id}`)
        .order('last_message_at', { ascending: false, nullsFirst: false });

      if (error) throw error;

      // Format conversations to always show the other user
      const formattedConversations = data?.map(conv => {
        const otherUser = conv.user1?.user_id === session.user.id 
          ? conv.user2 
          : conv.user1;
        
        return {
          ...conv,
          other_user: otherUser,
          unread_count: conv.user1_id === session.user.id 
            ? conv.user1_unread_count 
            : conv.user2_unread_count,
        };
      }) || [];

      setConversations(formattedConversations);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (convId: string) => {
    if (!session?.user?.id) return;

    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!sender_id(
            display_name,
            avatar_url
          )
        `)
        .eq('conversation_id', convId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);

      // Mark messages as read - fetch conversation to get user1_id/user2_id
      const { data: convData } = await supabase
        .from('conversations')
        .select('user1_id, user2_id')
        .eq('id', convId)
        .single();
      if (convData) {
        await supabase
          .from('conversations')
          .update({
            [`user${session.user.id === convData.user1_id ? '1' : '2'}_unread_count`]: 0,
          })
          .eq('id', convId);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const fetchConversationDetails = async (convId: string) => {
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
          )
        `)
        .eq('id', convId)
        .single();

      if (error) throw error;

      const otherUser = data.user1?.user_id === session?.user?.id 
        ? data.user2 
        : data.user1;

      setConversation({
        ...data,
        other_user: otherUser,
      });
    } catch (err: any) {
      setError(err.message);
    }
  };

  const subscribeToMessages = (convId: string) => {
    const subscription = supabase
      .channel(`messages:${convId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${convId}`,
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new]);
          
          // Update conversation last message
          setConversations(prev =>
            prev.map(conv =>
              conv.id === convId
                ? {
                    ...conv,
                    last_message: payload.new,
                    last_message_at: payload.new.created_at,
                  }
                : conv
            )
          );
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const sendMessage = async (
    messageText: string,
    type: 'text' | 'image' | 'location' = 'text',
    metadata?: any
  ) => {
    if (!session?.user?.id || !conversationId) throw new Error('Cannot send message');

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: session.user.id,
          message_text: messageText,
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
          last_message_text: messageText,
          last_message_at: new Date().toISOString(),
          last_message_sender_id: session.user.id,
        })
        .eq('id', conversationId);

      // Increment unread count for the other user
      const otherUserId = conversation?.user1_id === session.user.id
        ? conversation?.user2_id
        : conversation?.user1_id;

      await supabase.rpc('increment_unread_count', {
        conv_id: conversationId,
        user_id: otherUserId,
      });

      // Send push notification
      await supabase.functions.invoke('send-notification', {
        body: {
          userId: otherUserId,
          title: conversation?.other_user?.display_name,
          body: messageText,
          data: { conversationId, type: 'message' },
        },
      });

      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const createConversation = async (userId: string) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      // Check if conversation already exists
      const { data: existing } = await supabase
        .from('conversations')
        .select('*')
        .or(
          `and(user1_id.eq.${session.user.id},user2_id.eq.${userId}),` +
          `and(user1_id.eq.${userId},user2_id.eq.${session.user.id})`
        )
        .single();

      if (existing) {
        return existing;
      }

      // Create new conversation
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          user1_id: session.user.id,
          user2_id: userId,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const deleteMessage = async (messageId: string) => {
    if (!session?.user?.id) throw new Error('Not authenticated');

    try {
      const { error } = await supabase
        .from('messages')
        .update({
          is_deleted: true,
          deleted_at: new Date().toISOString(),
          deleted_by: session.user.id,
        })
        .eq('id', messageId)
        .eq('sender_id', session.user.id);

      if (error) throw error;

      setMessages(prev =>
        prev.map(msg =>
          msg.id === messageId
            ? { ...msg, is_deleted: true, message_text: '[Message deleted]' }
            : msg
        )
      );
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const markAsRead = async (convId: string) => {
    if (!session?.user?.id) return;

    try {
      await supabase
        .from('conversations')
        .update({
          [`user${session.user.id === conversation?.user1_id ? '1' : '2'}_unread_count`]: 0,
        })
        .eq('id', convId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return {
    conversations,
    messages,
    conversation,
    loading,
    error,
    sendMessage,
    createConversation,
    deleteMessage,
    markAsRead,
    refetch: fetchConversations,
  };
};