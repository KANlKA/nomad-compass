import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { matchesAPI, type Match, type SwipeData } from '@/src/services/api/matches';
import { supabase } from '@/src/services/supabase';

interface MatchState {
  // State
  matches: Match[];
  potentialMatches: any[];
  swipeHistory: any[];
  currentMatch: Match | null;
  isLoading: boolean;
  error: string | null;
  
  // Stats
  dailyLikesRemaining: number;
  superLikesRemaining: number;
  
  // Actions
  setMatches: (matches: Match[]) => void;
  setPotentialMatches: (potentialMatches: any[]) => void;
  setSwipeHistory: (swipeHistory: any[]) => void;
  setCurrentMatch: (match: Match | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setDailyLikesRemaining: (count: number) => void;
  setSuperLikesRemaining: (count: number) => void;
  
  // Match methods
  fetchMatches: (userId: string) => Promise<void>;
  fetchPotentialMatches: (userId: string, matchType: 'dating' | 'friends', options?: any) => Promise<void>;
  fetchSwipeHistory: (userId: string) => Promise<void>;
  
  // Swipe actions
  swipe: (data: SwipeData) => Promise<{ matched: boolean; matchId?: string }>;
  sendLike: (swiperId: string, swipedUserId: string, matchType: 'dating' | 'friends') => Promise<any>;
  sendSuperLike: (swiperId: string, swipedUserId: string, matchType: 'dating' | 'friends') => Promise<any>;
  sendPass: (swiperId: string, swipedUserId: string, matchType: 'dating' | 'friends') => Promise<any>;
  
  // Match management
  unmatch: (userId: string, matchId: string) => Promise<void>;
  getMatch: (matchId: string) => Promise<Match | null>;
  
  // Stats
  fetchDailyLikesRemaining: (userId: string) => Promise<void>;
  fetchSuperLikesRemaining: (userId: string) => Promise<void>;
  
  // Realtime
  subscribeToNewMatches: (userId: string, callback: (match: Match) => void) => () => void;
  
  // Cleanup
  reset: () => void;
}

export const useMatchStore = create<MatchState>()(
  persist(
    (set, get) => ({
      // Initial state
      matches: [],
      potentialMatches: [],
      swipeHistory: [],
      currentMatch: null,
      isLoading: false,
      error: null,
      dailyLikesRemaining: 10,
      superLikesRemaining: 0,

      // Setters
      setMatches: (matches) => set({ matches }),
      setPotentialMatches: (potentialMatches) => set({ potentialMatches }),
      setSwipeHistory: (swipeHistory) => set({ swipeHistory }),
      setCurrentMatch: (currentMatch) => set({ currentMatch }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      setDailyLikesRemaining: (dailyLikesRemaining) => set({ dailyLikesRemaining }),
      setSuperLikesRemaining: (superLikesRemaining) => set({ superLikesRemaining }),

      // Fetch matches
      fetchMatches: async (userId) => {
        try {
          set({ isLoading: true, error: null });
          
          const matches = await matchesAPI.getMatches(userId);
          
          set({ matches, isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Fetch potential matches
      fetchPotentialMatches: async (userId, matchType, options) => {
        try {
          set({ isLoading: true, error: null });
          
          const potentialMatches = await matchesAPI.getPotentialMatches(userId, matchType, options);
          
          set({ potentialMatches, isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Fetch swipe history
      fetchSwipeHistory: async (userId) => {
        try {
          set({ isLoading: true, error: null });
          
          const swipeHistory = await matchesAPI.getSwipeHistory(userId);
          
          set({ swipeHistory, isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Swipe
      swipe: async (data) => {
        try {
          set({ isLoading: true, error: null });
          
          const result = await matchesAPI.swipe(data);
          
          // Update daily likes remaining
          if (data.action === 'like' || data.action === 'super_like') {
            const { dailyLikesRemaining } = get();
            if (dailyLikesRemaining !== Infinity) {
              set({ dailyLikesRemaining: dailyLikesRemaining - 1 });
            }
          }
          
          // Update super likes remaining
          if (data.action === 'super_like') {
            const { superLikesRemaining } = get();
            set({ superLikesRemaining: superLikesRemaining - 1 });
          }
          
          set({ isLoading: false });
          
          // If match created, fetch updated matches list
          if (result.matched && result.matchId) {
            const matches = await matchesAPI.getMatches(data.swiperId);
            if (matches && matches.length > 0) {
              set({ matches });
            }
          }
          
          return result;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Send like
      sendLike: async (swiperId, swipedUserId, matchType) => {
        return get().swipe({
          swiperId,
          swipedUserId,
          action: 'like',
          matchType,
        });
      },

      // Send super like
      sendSuperLike: async (swiperId, swipedUserId, matchType) => {
        return get().swipe({
          swiperId,
          swipedUserId,
          action: 'super_like',
          matchType,
        });
      },

      // Send pass
      sendPass: async (swiperId, swipedUserId, matchType) => {
        return get().swipe({
          swiperId,
          swipedUserId,
          action: 'pass',
          matchType,
        });
      },

      // Unmatch
      unmatch: async (userId, matchId) => {
        try {
          set({ isLoading: true, error: null });
          
          await matchesAPI.unmatch(userId, matchId);
          
          // Remove from matches list
          const { matches } = get();
          set({
            matches: matches.filter(m => m.id !== matchId),
            isLoading: false,
          });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Get match
      getMatch: async (matchId) => {
        try {
          // Check if match exists in store
          const { matches } = get();
          const cachedMatch = matches.find(m => m.id === matchId);
          
          if (cachedMatch) {
            return cachedMatch;
          }
          
          // Fetch from API
          const match = await matchesAPI.getMatch(matchId);
          return match;
        } catch (error: any) {
          set({ error: error.message });
          return null;
        }
      },

      // Fetch daily likes remaining
      fetchDailyLikesRemaining: async (userId) => {
        try {
          const remaining = await matchesAPI.getDailyLikesRemaining(userId);
          set({ dailyLikesRemaining: remaining });
        } catch (error: any) {
          console.error('Error fetching daily likes:', error);
        }
      },

      // Fetch super likes remaining
      fetchSuperLikesRemaining: async (userId) => {
        try {
          const remaining = await matchesAPI.getSuperLikesRemaining(userId);
          set({ superLikesRemaining: remaining });
        } catch (error: any) {
          console.error('Error fetching super likes:', error);
        }
      },

      // Subscribe to new matches
      subscribeToNewMatches: (userId, callback) => {
        const subscription = supabase
          .channel('new-matches')
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'matches',
              filter: `user2_id=eq.${userId}`,
            },
            async (payload) => {
              const matches = await matchesAPI.getMatches(userId);
              if (matches && matches.length > 0) {
                set({ matches });
                const newMatch = matches.find(m => m.id === payload.new.id);
                if (newMatch) callback(newMatch);
              }
            }
          )
          .subscribe();

        return () => {
          subscription.unsubscribe();
        };
      },

      // Reset store
      reset: () => {
        set({
          matches: [],
          potentialMatches: [],
          swipeHistory: [],
          currentMatch: null,
          isLoading: false,
          error: null,
          dailyLikesRemaining: 10,
          superLikesRemaining: 0,
        });
      },
    }),
    {
      name: 'nomad-compass-matches',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        matches: state.matches,
        dailyLikesRemaining: state.dailyLikesRemaining,
        superLikesRemaining: state.superLikesRemaining,
      }),
    }
  )
);