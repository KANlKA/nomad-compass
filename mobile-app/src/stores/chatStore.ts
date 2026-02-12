import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { chatAPI, type Conversation, type Message } from '@/src/services/api/chat';

interface ChatState {
  // State
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  currentConversation: Conversation | null;
  isLoading: boolean;
  error: string | null;
  
  // Typing indicators
  typingUsers: Record<string, string[]>;
  
  // Unread counts
  totalUnreadCount: number;
  
  // Actions
  setConversations: (conversations: Conversation[]) => void;
  setMessages: (conversationId: string, messages: Message[]) => void;
  addMessage: (conversationId: string, message: Message) => void;
  setCurrentConversation: (conversation: Conversation | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setTypingUsers: (conversationId: string, users: string[]) => void;
  setTotalUnreadCount: (count: number) => void;
  
  // Chat methods
  fetchConversations: (userId: string) => Promise<void>;
  fetchMessages: (conversationId: string) => Promise<void>;
  sendMessage: (conversationId: string, senderId: string, text: string, type?: string, metadata?: any) => Promise<Message>;
  createConversation: (userId: string, otherUserId: string, matchId?: string) => Promise<Conversation>;
  
  // Message management
  deleteMessage: (messageId: string, userId: string) => Promise<void>;
  markAsRead: (conversationId: string, userId: string) => Promise<void>;
  
  // Typing indicators
  sendTypingIndicator: (conversationId: string, userId: string, isTyping: boolean) => Promise<void>;
  
  // Search
  searchMessages: (conversationId: string, query: string) => Promise<Message[]>;
  
  // Realtime
  subscribeToMessages: (conversationId: string, userId: string) => () => void;
  subscribeToTyping: (conversationId: string, userId: string) => () => void;
  
  // Cleanup
  clearMessages: (conversationId: string) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      // Initial state
      conversations: [],
      messages: {},
      currentConversation: null,
      isLoading: false,
      error: null,
      typingUsers: {},
      totalUnreadCount: 0,

      // Setters
      setConversations: (conversations) => {
        // Calculate total unread count
        const totalUnreadCount = conversations.reduce(
          (sum, conv) => sum + (conv.unreadCount || 0),
          0
        );
        
        set({ conversations, totalUnreadCount });
      },
      
      setMessages: (conversationId, messages) => {
        set((state) => ({
          messages: {
            ...state.messages,
            [conversationId]: messages,
          },
        }));
      },
      
      addMessage: (conversationId, message) => {
        set((state) => {
          const currentMessages = state.messages[conversationId] || [];
          
          // Don't add duplicate messages
          if (currentMessages.some(m => m.id === message.id)) {
            return state;
          }
          
          return {
            messages: {
              ...state.messages,
              [conversationId]: [...currentMessages, message],
            },
          };
        });
        
        // Update conversation last message
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  lastMessage: {
                    text: message.text || '',
                    senderId: message.senderId,
                    createdAt: message.createdAt,
                  },
                  updatedAt: message.createdAt,
                }
              : conv
          ),
        }));
      },
      
      setCurrentConversation: (currentConversation) => set({ currentConversation }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      
      setTypingUsers: (conversationId, users) => {
        set((state) => ({
          typingUsers: {
            ...state.typingUsers,
            [conversationId]: users,
          },
        }));
      },
      
      setTotalUnreadCount: (totalUnreadCount) => set({ totalUnreadCount }),

      // Fetch conversations
      fetchConversations: async (userId) => {
        try {
          set({ isLoading: true, error: null });
          
          const conversations = await chatAPI.getConversations(userId);
          
          set({ conversations, isLoading: false });
          
          // Calculate total unread count
          const totalUnreadCount = conversations.reduce(
            (sum, conv) => sum + (conv.unreadCount || 0),
            0
          );
          set({ totalUnreadCount });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Fetch messages
      fetchMessages: async (conversationId) => {
        try {
          set({ isLoading: true, error: null });
          
          const messages = await chatAPI.getMessages(conversationId);
          
          set((state) => ({
            messages: {
              ...state.messages,
              [conversationId]: messages,
            },
            isLoading: false,
          }));
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Send message
      sendMessage: async (conversationId, senderId, text, type = 'text', metadata) => {
        try {
          set({ isLoading: true, error: null });
          
          const message = await chatAPI.sendMessage(
            conversationId,
            senderId,
            text,
            type as any,
            metadata
          );
          
          // Add message to store
          get().addMessage(conversationId, message);
          
          set({ isLoading: false });
          
          return message;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Create conversation
      createConversation: async (userId, otherUserId, matchId) => {
        try {
          set({ isLoading: true, error: null });
          
          const conversation = await chatAPI.createConversation(userId, otherUserId, matchId);
          
          // Add to conversations list
          set((state) => ({
            conversations: [conversation, ...state.conversations],
            isLoading: false,
          }));
          
          return conversation;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Delete message
      deleteMessage: async (messageId, userId) => {
        try {
          set({ isLoading: true, error: null });
          
          await chatAPI.deleteMessage(messageId, userId);
          
          // Remove message from store
          set((state) => {
            const updatedMessages = { ...state.messages };
            
            Object.keys(updatedMessages).forEach((convId) => {
              updatedMessages[convId] = updatedMessages[convId].map((msg) =>
                msg.id === messageId
                  ? { ...msg, text: '[Message deleted]', isDeleted: true }
                  : msg
              );
            });
            
            return { messages: updatedMessages, isLoading: false };
          });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Mark as read
      markAsRead: async (conversationId, userId) => {
        try {
          await chatAPI.markAsRead(conversationId, userId);
          
          // Update unread count
          set((state) => ({
            conversations: state.conversations.map((conv) =>
              conv.id === conversationId
                ? { ...conv, unreadCount: 0 }
                : conv
            ),
          }));
          
          // Recalculate total unread count
          const { conversations } = get();
          const totalUnreadCount = conversations.reduce(
            (sum, conv) => sum + (conv.unreadCount || 0),
            0
          );
          set({ totalUnreadCount });
        } catch (error: any) {
          set({ error: error.message });
          throw error;
        }
      },

      // Send typing indicator
      sendTypingIndicator: async (conversationId, userId, isTyping) => {
        try {
          await chatAPI.sendTypingIndicator(conversationId, userId, isTyping);
        } catch (error: any) {
          console.error('Error sending typing indicator:', error);
        }
      },

      // Search messages
      searchMessages: async (conversationId, query) => {
        try {
          set({ isLoading: true, error: null });
          
          const results = await chatAPI.searchMessages(conversationId, query);
          
          set({ isLoading: false });
          return results;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Subscribe to messages
      subscribeToMessages: (conversationId, userId) => {
        return chatAPI.subscribeToMessages(conversationId, (message) => {
          // Add message to store
          get().addMessage(conversationId, message);
          
          // Mark as read if it's the current conversation
          const { currentConversation } = get();
          if (currentConversation?.id === conversationId && message.senderId !== userId) {
            get().markAsRead(conversationId, userId);
          } else if (message.senderId !== userId) {
            // Increment unread count
            set((state) => ({
              conversations: state.conversations.map((conv) =>
                conv.id === conversationId
                  ? { ...conv, unreadCount: (conv.unreadCount || 0) + 1 }
                  : conv
              ),
            }));
            
            // Recalculate total unread count
            const { conversations } = get();
            const totalUnreadCount = conversations.reduce(
              (sum, conv) => sum + (conv.unreadCount || 0),
              0
            );
            set({ totalUnreadCount });
          }
        });
      },

      // Subscribe to typing indicators
      subscribeToTyping: (conversationId, userId) => {
        return chatAPI.subscribeToTyping(
          conversationId,
          userId,
          (isTyping) => {
            set((state) => {
              const currentTyping = state.typingUsers[conversationId] || [];
              
              if (isTyping && !currentTyping.includes(userId)) {
                return {
                  typingUsers: {
                    ...state.typingUsers,
                    [conversationId]: [...currentTyping, userId],
                  },
                };
              } else if (!isTyping) {
                return {
                  typingUsers: {
                    ...state.typingUsers,
                    [conversationId]: currentTyping.filter(id => id !== userId),
                  },
                };
              }
              
              return state;
            });
            
            // Clear typing indicator after 3 seconds
            if (isTyping) {
              setTimeout(() => {
                set((state) => ({
                  typingUsers: {
                    ...state.typingUsers,
                    [conversationId]: state.typingUsers[conversationId]?.filter(
                      id => id !== userId
                    ) || [],
                  },
                }));
              }, 3000);
            }
          }
        );
      },

      // Clear messages for a conversation
      clearMessages: (conversationId) => {
        set((state) => {
          const { [conversationId]: _, ...rest } = state.messages;
          return { messages: rest };
        });
      },

      // Reset store
      reset: () => {
        // Unsubscribe from all subscriptions
        chatAPI.unsubscribeAll();
        
        set({
          conversations: [],
          messages: {},
          currentConversation: null,
          isLoading: false,
          error: null,
          typingUsers: {},
          totalUnreadCount: 0,
        });
      },
    }),
    {
      name: 'nomad-compass-chat',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        totalUnreadCount: state.totalUnreadCount,
      }),
    }
  )
);