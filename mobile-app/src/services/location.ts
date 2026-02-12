import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

const LOCATION_TASK_NAME = 'BACKGROUND_LOCATION_TASK';
const LOCATION_ACCURACY = Location.Accuracy.Balanced;
const LOCATION_TIME_INTERVAL = 300000; // 5 minutes
const LOCATION_DISTANCE_INTERVAL = 1000; // 1 km

export interface LocationCoords {
  latitude: number;
  longitude: number;
  altitude: number | null;
  accuracy: number | null;
  timestamp: string;
}

export interface PlaceInfo {
  name: string;
  city: string;
  state: string;
  country: string;
  formattedAddress: string;
}

// Define background task
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error('Background location task error:', error);
    return;
  }

  if (data) {
    const { locations } = data as any;
    const location = locations[0];
    
    // Handle location update in background
    await LocationService.handleBackgroundLocation(location);
  }
});

export class LocationService {
  private static instance: LocationService;
  private currentLocation: LocationCoords | null = null;
  private locationSubscription: Location.LocationSubscription | null = null;

  private constructor() {}

  static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService();
    }
    return LocationService.instance;
  }

  async requestPermissions(): Promise<boolean> {
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        return false;
      }

      // Request background permissions for iOS
      if (Platform.OS === 'ios') {
        const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
        if (backgroundStatus !== 'granted') {
          console.warn('Background location permission denied');
        }
      }

      return true;
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  }

  async getCurrentLocation(): Promise<LocationCoords | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: LOCATION_ACCURACY,
      });

      const coords: LocationCoords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        altitude: location.coords.altitude,
        accuracy: location.coords.accuracy,
        timestamp: new Date(location.timestamp).toISOString(),
      };

      this.currentLocation = coords;
      return coords;
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  async startTracking(onLocationUpdate?: (location: LocationCoords) => void) {
    try {
      // Stop any existing tracking
      await this.stopTracking();

      // Start foreground tracking
      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: LOCATION_ACCURACY,
          timeInterval: LOCATION_TIME_INTERVAL,
          distanceInterval: LOCATION_DISTANCE_INTERVAL,
        },
        (location) => {
          const coords: LocationCoords = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            altitude: location.coords.altitude,
            accuracy: location.coords.accuracy,
            timestamp: new Date(location.timestamp).toISOString(),
          };

          this.currentLocation = coords;
          onLocationUpdate?.(coords);
        }
      );

      // Start background tracking
      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: LOCATION_ACCURACY,
        timeInterval: LOCATION_TIME_INTERVAL,
        distanceInterval: LOCATION_DISTANCE_INTERVAL,
        foregroundService: {
          notificationTitle: 'Nomad Compass',
          notificationBody: 'Tracking your location to find nearby van lifers',
          notificationColor: '#2E7D32',
        },
      });
    } catch (error) {
      console.error('Error starting location tracking:', error);
      throw error;
    }
  }

  async stopTracking() {
    try {
      // Stop foreground tracking
      if (this.locationSubscription) {
        this.locationSubscription.remove();
        this.locationSubscription = null;
      }

      // Stop background tracking
      const isTaskRegistered = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
      if (isTaskRegistered) {
        await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
      }
    } catch (error) {
      console.error('Error stopping location tracking:', error);
    }
  }

  static async handleBackgroundLocation(location: Location.LocationObject) {
    // This method will be called when a background location is received
    // You can update the user's location in Supabase here
    console.log('Background location update:', location);
    
    // TODO: Update user location in Supabase
    // This requires a secure way to authenticate in background
  }

  async getPlaceName(latitude: number, longitude: number): Promise<PlaceInfo | null> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      );
      
      const data = await response.json();
      
      if (data.address) {
        const placeInfo: PlaceInfo = {
          name: data.name || '',
          city: data.address.city || data.address.town || data.address.village || '',
          state: data.address.state || '',
          country: data.address.country || '',
          formattedAddress: data.display_name || '',
        };
        
        return placeInfo;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting place name:', error);
      return null;
    }
  }

  async searchPlaces(query: string, limit: number = 10): Promise<any[]> {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=${limit}`
      );
      
      const data = await response.json();
      
      return data.map((item: any) => ({
        id: item.place_id,
        name: item.display_name,
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
        type: item.type,
      }));
    } catch (error) {
      console.error('Error searching places:', error);
      return [];
    }
  }

  async calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): Promise<number> {
    const R = 3958.8; // Earth's radius in miles
    
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
      Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return Math.round(distance * 10) / 10; // Round to 1 decimal
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  getCurrentLocationCoords(): LocationCoords | null {
    return this.currentLocation;
  }

  async isLocationEnabled(): Promise<boolean> {
    const enabled = await Location.hasServicesEnabledAsync();
    return enabled;
  }
}

export const locationService = LocationService.getInstance();