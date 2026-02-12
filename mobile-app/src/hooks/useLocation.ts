import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { supabase } from '@/src/services/supabase';
import { useAuthStore } from '@/src/stores/authStore';
import { useLocationStore } from '@/src/stores/locationStore';

export const useLocation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { session } = useAuthStore();
  const { 
    currentLocation, 
    setCurrentLocation,
    setLocationPermission,
    locationPermission,
  } = useLocationStore();

  useEffect(() => {
    let locationSubscription: Location.LocationSubscription | null = null;

    const startLocationTracking = async () => {
      if (!locationPermission) return;

      // Start watching position
      locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 300000, // 5 minutes
          distanceInterval: 1000, // 1 km
        },
        (location) => {
          handleLocationUpdate(location);
        }
      );
    };

    startLocationTracking();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, [locationPermission]);

  const requestPermissions = async () => {
    setLoading(true);
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        setLocationPermission(false);
        setError('Location permission is required to find nearby van lifers');
        return false;
      }

      setLocationPermission(true);

      // Get initial location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      await handleLocationUpdate(location);
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleLocationUpdate = async (location: Location.LocationObject) => {
    const { latitude, longitude } = location.coords;
    
    setCurrentLocation({
      latitude,
      longitude,
      altitude: 0,
      accuracy: 0,
      timestamp: new Date().toISOString(),
    });

    if (session?.user?.id) {
      // Update user's current location in database
      try {
        await supabase
          .from('profiles')
          .update({
            current_location: `POINT(${longitude} ${latitude})`,
            location_updated_at: new Date().toISOString(),
            location_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
          })
          .eq('user_id', session.user.id);
      } catch (error) {
        console.error('Error updating location:', error);
      }
    }
  };

  const getPlaceName = async (latitude: number, longitude: number): Promise<string> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`
      );
      const data = await response.json();
      
      if (data.address) {
        const city = data.address.city || data.address.town || data.address.village;
        const state = data.address.state;
        return [city, state].filter(Boolean).join(', ');
      }
      return 'Unknown location';
    } catch (error) {
      console.error('Error getting place name:', error);
      return 'Unknown location';
    }
  };

  const updateUserLocationName = async () => {
    if (!currentLocation) return;
    
    try {
      const placeName = await getPlaceName(
        currentLocation.latitude,
        currentLocation.longitude
      );
      
      if (session?.user?.id) {
        await supabase
          .from('profiles')
          .update({
            current_location_name: placeName,
          })
          .eq('user_id', session.user.id);
      }
    } catch (error) {
      console.error('Error updating location name:', error);
    }
  };

  const shareLocationWithUser = async (userId: string, duration: number = 60) => {
    if (!currentLocation || !session?.user?.id) return;

    try {
      const expiresAt = new Date(Date.now() + duration * 60 * 1000).toISOString();

      const { error } = await supabase
        .from('location_shares')
        .insert({
          user_id: session.user.id,
          shared_with_user_id: userId,
          location: `POINT(${currentLocation.longitude} ${currentLocation.latitude})`,
          location_name: await getPlaceName(currentLocation.latitude, currentLocation.longitude),
          expires_at: expiresAt,
        });

      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const stopSharingLocation = async (shareId: string) => {
    try {
      const { error } = await supabase
        .from('location_shares')
        .update({ is_active: false })
        .eq('id', shareId);

      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return {
    currentLocation,
    loading,
    error,
    locationPermission,
    requestPermissions,
    getPlaceName,
    updateUserLocationName,
    shareLocationWithUser,
    stopSharingLocation,
  };
};