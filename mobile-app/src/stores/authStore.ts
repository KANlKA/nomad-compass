import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/src/services/supabase';
import { authAPI } from '@/src/services/api/auth';
import { Session, User } from '@supabase/supabase-js';
import { SubscriptionTier } from '@/src/types/user';

interface AuthState {
  // State
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  
  // Actions
  setSession: (session: Session | null) => void;
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Auth methods
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string, phone?: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  
  // Verification
  verifyPhone: (code: string) => Promise<void>;
  uploadVanVerification: (vanPhoto: string, documentPhoto?: string | null) => Promise<void>;
  
  // Subscription
  updateSubscription: (tier: SubscriptionTier) => Promise<void>;
  
  // Cleanup
  reset: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      session: null,
      user: null,
      isLoading: true,
      isAuthenticated: false,
      error: null,

      // Setters
      setSession: (session) => set({ 
        session, 
        isAuthenticated: !!session,
        user: session?.user || null 
      }),
      
      setUser: (user) => set({ user }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),

      // Initialize auth
      initialize: async () => {
        try {
          set({ isLoading: true });
          
          // Get current session
          const { data: { session } } = await supabase.auth.getSession();
          
          set({
            session,
            user: session?.user || null,
            isAuthenticated: !!session,
            isLoading: false,
          });

          // Listen for auth changes
          supabase.auth.onAuthStateChange((_event, session) => {
            set({
              session,
              user: session?.user || null,
              isAuthenticated: !!session,
            });
          });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
        }
      },

      // Sign in
      signIn: async (email, password) => {
        try {
          set({ isLoading: true, error: null });
          
          await authAPI.signIn({ email, password });
          const { data: { session } } = await supabase.auth.getSession();
          
          set({
            session: session || null,
            user: session?.user || null,
            isAuthenticated: !!session,
            isLoading: false,
          });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Sign up
      signUp: async (email, password, displayName, phone) => {
        try {
          set({ isLoading: true, error: null });
          
          await authAPI.signUp({
            email,
            password,
            displayName,
            phone,
          });
          const { data: { session } } = await supabase.auth.getSession();
          
          set({
            session: session || null,
            user: session?.user || null,
            isAuthenticated: !!session,
            isLoading: false,
          });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Sign out
      signOut: async () => {
        try {
          set({ isLoading: true });
          
          await authAPI.signOut();
          
          set({
            session: null,
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Reset password
      resetPassword: async (email) => {
        try {
          set({ isLoading: true, error: null });
          await authAPI.resetPassword(email);
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Update password
      updatePassword: async (newPassword) => {
        try {
          set({ isLoading: true, error: null });
          await authAPI.updatePassword(newPassword);
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Verify phone
      verifyPhone: async (code) => {
        try {
          set({ isLoading: true, error: null });
          
          const { user } = get();
          if (!user) throw new Error('Not authenticated');
          
          await authAPI.verifyPhone(user.id, code);
          
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Upload van verification
      uploadVanVerification: async (vanPhoto, documentPhoto) => {
        try {
          set({ isLoading: true, error: null });
          
          const { user } = get();
          if (!user) throw new Error('Not authenticated');
          
          await authAPI.verifyVan(user.id, vanPhoto, documentPhoto);
          
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Update subscription
      updateSubscription: async (tier) => {
        try {
          const { user } = get();
          if (!user) throw new Error('Not authenticated');
          
          await supabase
            .from('profiles')
            .update({ subscription_tier: tier })
            .eq('user_id', user.id);
        } catch (error: any) {
          set({ error: error.message });
          throw error;
        }
      },

      // Reset store
      reset: () => {
        set({
          session: null,
          user: null,
          isLoading: false,
          isAuthenticated: false,
          error: null,
        });
      },
    }),
    {
      name: 'nomad-compass-auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        session: state.session,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
