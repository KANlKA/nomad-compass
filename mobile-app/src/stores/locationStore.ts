import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { locationService, type LocationCoords, type PlaceInfo } from '@/src/services/location';
import { supabase } from '@/src/services/supabase';

interface LocationState {
  // State
  currentLocation: LocationCoords | null;
  currentPlace: PlaceInfo | null;
  locationPermission: boolean;
  isTracking: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setCurrentLocation: (location: LocationCoords | null) => void;
  setCurrentPlace: (place: PlaceInfo | null) => void;
  setLocationPermission: (permission: boolean) => void;
  setIsTracking: (isTracking: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Location methods
  requestPermissions: () => Promise<boolean>;
  getCurrentLocation: () => Promise<LocationCoords | null>;
  startTracking: (userId?: string) => Promise<void>;
  stopTracking: () => Promise<void>;
  updateUserLocation: (userId: string) => Promise<void>;
  
  // Geocoding
  getPlaceName: (latitude: number, longitude: number) => Promise<PlaceInfo | null>;
  searchPlaces: (query: string, limit?: number) => Promise<any[]>;
  
  // Distance
  calculateDistance: (lat1: number, lon1: number, lat2: number, lon2: number) => Promise<number>;
  
  // Sharing
  shareLocation: (userId: string, sharedWithUserId: string, duration?: number) => Promise<void>;
  stopSharing: (shareId: string) => Promise<void>;
  
  // Cleanup
  reset: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentLocation: null,
      currentPlace: null,
      locationPermission: false,
      isTracking: false,
      isLoading: false,
      error: null,

      // Setters
      setCurrentLocation: (currentLocation) => set({ currentLocation }),
      setCurrentPlace: (currentPlace) => set({ currentPlace }),
      setLocationPermission: (locationPermission) => set({ locationPermission }),
      setIsTracking: (isTracking) => set({ isTracking }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),

      // Request permissions
      requestPermissions: async () => {
        try {
          set({ isLoading: true, error: null });
          
          const granted = await locationService.requestPermissions();
          
          set({
            locationPermission: granted,
            isLoading: false,
          });
          
          if (granted) {
            await get().getCurrentLocation();
          }
          
          return granted;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          return false;
        }
      },

      // Get current location
      getCurrentLocation: async () => {
        try {
          set({ isLoading: true, error: null });
          
          const location = await locationService.getCurrentLocation();
          
          if (location) {
            set({ currentLocation: location, isLoading: false });
            
            // Get place name
            const place = await locationService.getPlaceName(
              location.latitude,
              location.longitude
            );
            set({ currentPlace: place });
          }
          
          return location;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          return null;
        }
      },

      // Start tracking
      startTracking: async (userId) => {
        try {
          set({ isLoading: true, error: null });
          
          await locationService.startTracking(async (location) => {
            set({ currentLocation: location, isTracking: true });
            
            // Get place name
            const place = await locationService.getPlaceName(
              location.latitude,
              location.longitude
            );
            set({ currentPlace: place });
            
            // Update user location in database if userId provided
            if (userId) {
              await get().updateUserLocation(userId);
            }
          });
          
          set({ isTracking: true, isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Stop tracking
      stopTracking: async () => {
        try {
          set({ isLoading: true, error: null });
          
          await locationService.stopTracking();
          
          set({ isTracking: false, isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Update user location in database
      updateUserLocation: async (userId) => {
        try {
          const { currentLocation, currentPlace } = get();
          
          if (currentLocation && userId) {
            await supabase
              .from('profiles')
              .update({
                current_location: `POINT(${currentLocation.longitude} ${currentLocation.latitude})`,
                current_location_name: currentPlace?.formattedAddress || currentPlace?.name,
                location_updated_at: new Date().toISOString(),
                location_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              })
              .eq('user_id', userId);
          }
        } catch (error: any) {
          console.error('Error updating user location:', error);
        }
      },

      // Get place name
      getPlaceName: async (latitude, longitude) => {
        try {
          set({ isLoading: true, error: null });
          
          const place = await locationService.getPlaceName(latitude, longitude);
          
          set({ isLoading: false });
          return place;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          return null;
        }
      },

      // Search places
      searchPlaces: async (query, limit = 10) => {
        try {
          set({ isLoading: true, error: null });
          
          const results = await locationService.searchPlaces(query, limit);
          
          set({ isLoading: false });
          return results;
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          return [];
        }
      },

      // Calculate distance
      calculateDistance: async (lat1, lon1, lat2, lon2) => {
        try {
          return await locationService.calculateDistance(lat1, lon1, lat2, lon2);
        } catch (error: any) {
          set({ error: error.message });
          return 0;
        }
      },

      // Share location
      shareLocation: async (userId, sharedWithUserId, duration = 60) => {
        try {
          set({ isLoading: true, error: null });
          
          const { currentLocation } = get();
          
          if (!currentLocation) {
            throw new Error('No current location');
          }
          
          const expiresAt = new Date(Date.now() + duration * 60 * 1000).toISOString();
          
          const { error } = await supabase
            .from('location_shares')
            .insert({
              user_id: userId,
              shared_with_user_id: sharedWithUserId,
              location: `POINT(${currentLocation.longitude} ${currentLocation.latitude})`,
              location_name: get().currentPlace?.formattedAddress,
              expires_at: expiresAt,
            });
          
          if (error) throw error;
          
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Stop sharing
      stopSharing: async (shareId) => {
        try {
          set({ isLoading: true, error: null });
          
          const { error } = await supabase
            .from('location_shares')
            .update({ is_active: false })
            .eq('id', shareId);
          
          if (error) throw error;
          
          set({ isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          throw error;
        }
      },

      // Reset store
      reset: () => {
        set({
          currentLocation: null,
          currentPlace: null,
          locationPermission: false,
          isTracking: false,
          isLoading: false,
          error: null,
        });
      },
    }),
    {
      name: 'nomad-compass-location',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        locationPermission: state.locationPermission,
        isTracking: state.isTracking,
      }),
    }
  )
);