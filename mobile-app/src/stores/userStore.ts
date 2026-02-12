import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usersAPI, type UpdateProfileData, type User } from '@/src/services/api/users';
import { storageService } from '@/src/services/storage';

interface UserState {
  // State
  currentUser: User | null;
  profile: User | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setCurrentUser: (user: User | null) => void;
  setProfile: (profile: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  
  // User methods
  fetchCurrentUser: (userId: string) => Promise<void>;
  fetchUserProfile: (userId: string) => Promise<User>;
  updateProfile: (userId: string, data: UpdateProfileData) => Promise<void>;
  updateLocation: (userId: string, latitude: number, longitude: number, locationName: string) => Promise<void>;
  uploadAvatar: (userId: string, uri: string) => Promise<string>;
  
  // Social methods
  vouchUser: (userId: string, vouchedUserId: string, comment?: string) => Promise<void>;
  blockUser: (userId: string, blockedUserId: string, reason?: string) => Promise<void>;
  unblockUser: (userId: string, blockedUserId: string) => Promise<void>;
  reportUser: (userId: string, reportedUserId: string, reason: string, description?: string) => Promise<void>;
  
  // Preferences
  updatePreferences: (userId: string, preferences: any) => Promise<void>;
  
  // Search
  searchUsers: (query: string) => Promise<User[]>;
  
  // Cleanup
  reset: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentUser: null,
      profile: null,
      isLoading: false,
      error: null,

      // Setters
      setCurrentUser: (currentUser) => set({ currentUser }),
      setProfile: (profile) => set({ profile }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),

      // Fetch current user
      fetchCurrentUser: async (userId) => {
        try {
          set({ isLoading: true, error: null });
          
          const user = await usersAPI.getProfile(userId);
          
          set({
            currentUser: user,
            profile: user,
            isLoading: false,
          });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Fetch user profile
      fetchUserProfile: async (userId) => {
        try {
          set({ isLoading: true, error: null });
          
          const profile = await usersAPI.getProfile(userId);
          
          set({ isLoading: false });
          return profile;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Update profile
      updateProfile: async (userId, data) => {
        try {
          set({ isLoading: true, error: null });
          
          const updatedProfile = await usersAPI.updateProfile(userId, data);
          
          set({
            currentUser: updatedProfile,
            profile: updatedProfile,
            isLoading: false,
          });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Update location
      updateLocation: async (userId, latitude, longitude, locationName) => {
        try {
          await usersAPI.updateLocation(userId, latitude, longitude, locationName);
          
          // Update local state
          const { currentUser } = get();
          if (currentUser) {
            set({
              currentUser: {
                ...currentUser,
                currentLocation: {
                  latitude,
                  longitude,
                  name: locationName,
                },
              },
            });
          }
        } catch (error: any) {
          set({ error: error.message });
          throw error;
        }
      },

      // Upload avatar
      uploadAvatar: async (userId, uri) => {
        try {
          set({ isLoading: true, error: null });
          
          // Upload using storage service
          const uploadResult = await storageService.uploadImage(uri, {
            bucket: 'avatars',
            path: `users/${userId}`,
            maxWidth: 500,
            maxHeight: 500,
            quality: 0.8,
          });
          const avatarUrl = uploadResult.url;
          
          // Update user profile
          const updatedProfile = await usersAPI.updateProfile(userId, { avatarUrl });
          
          // Update local state
          set({
            currentUser: updatedProfile,
            profile: updatedProfile,
            isLoading: false,
          });
          
          return avatarUrl;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Vouch user
      vouchUser: async (userId, vouchedUserId, comment) => {
        try {
          set({ isLoading: true, error: null });
          
          await usersAPI.vouchUser(userId, vouchedUserId, comment);
          
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Block user
      blockUser: async (userId, blockedUserId, reason) => {
        try {
          set({ isLoading: true, error: null });
          
          await usersAPI.blockUser(userId, blockedUserId, reason);
          
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Unblock user
      unblockUser: async (userId, blockedUserId) => {
        try {
          set({ isLoading: true, error: null });
          
          await usersAPI.unblockUser(userId, blockedUserId);
          
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Report user
      reportUser: async (userId, reportedUserId, reason, description) => {
        try {
          set({ isLoading: true, error: null });
          
          await usersAPI.reportUser(userId, reportedUserId, reason, description);
          
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Update preferences
      updatePreferences: async (userId, preferences) => {
        try {
          set({ isLoading: true, error: null });
          
          await usersAPI.updatePreferences(userId, preferences);
          
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Search users
      searchUsers: async (query) => {
        try {
          set({ isLoading: true, error: null });
          
          const results = await usersAPI.searchUsers(query);
          
          set({ isLoading: false });
          return results;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Reset store
      reset: () => {
        set({
          currentUser: null,
          profile: null,
          isLoading: false,
          error: null,
        });
      },
    }),
    {
      name: 'nomad-compass-user',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        currentUser: state.currentUser,
        profile: state.profile,
      }),
    }
  )
);
