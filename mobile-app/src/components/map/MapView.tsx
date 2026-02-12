import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Platform,
  TouchableOpacity,
  Text,
} from 'react-native';
import MapView, {
  PROVIDER_GOOGLE,
  Region,
  MapViewProps,
} from 'react-native-maps';
import type { UserLocationChangeEvent } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { colors } from '@/src/theme';
import { Loading } from '../common/Loading';

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

/** Convert react-native-maps UserLocationChangeEvent to expo-location LocationObject shape */
function eventToLocationObject(event: UserLocationChangeEvent): Location.LocationObject | null {
  const coord = event.nativeEvent?.coordinate;
  if (!coord) return null;
  return {
    coords: {
      latitude: coord.latitude,
      longitude: coord.longitude,
      altitude: coord.altitude ?? null,
      accuracy: coord.accuracy ?? null,
      altitudeAccuracy: coord.altitudeAccuracy ?? null,
      heading: coord.heading ?? null,
      speed: coord.speed ?? null,
    },
    timestamp: coord.timestamp ?? Date.now(),
  };
}

interface CustomMapViewProps extends Omit<MapViewProps, 'onUserLocationChange'> {
  initialRegion?: Region;
  showsUserLocation?: boolean;
  showsMyLocationButton?: boolean;
  showsCompass?: boolean;
  showsScale?: boolean;
  showsBuildings?: boolean;
  showsTraffic?: boolean;
  showsIndoors?: boolean;
  loadingEnabled?: boolean;
  onRegionChange?: (region: Region) => void;
  onRegionChangeComplete?: (region: Region) => void;
  /** Called with expo-location compatible location when user location updates */
  onUserLocationChange?: (location: Location.LocationObject) => void;
  children?: React.ReactNode;
}

export const CustomMapView: React.FC<CustomMapViewProps> = ({
  initialRegion,
  showsUserLocation = true,
  showsMyLocationButton = true,
  showsCompass = true,
  showsScale = true,
  showsBuildings = false,
  showsTraffic = false,
  showsIndoors = false,
  loadingEnabled = false,
  onRegionChange,
  onRegionChangeComplete,
  onUserLocationChange,
  children,
  ...props
}) => {
  const [region, setRegion] = useState<Region | undefined>(initialRegion);
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    if (!initialRegion) {
      getUserLocation();
    }
  }, []);

  const getUserLocation = async () => {
    try {
      setIsLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        console.log('Location permission denied');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation(location);
      
      const newRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      };
      
      setRegion(newRegion);
    } catch (error) {
      console.error('Error getting location:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegionChange = (newRegion: Region) => {
    setRegion(newRegion);
    onRegionChange?.(newRegion);
  };

  const handleRegionChangeComplete = (newRegion: Region) => {
    setRegion(newRegion);
    onRegionChangeComplete?.(newRegion);
  };

  const handleUserLocationChange = (event: UserLocationChangeEvent) => {
    const location = eventToLocationObject(event);
    if (location) {
      setUserLocation(location);
      onUserLocationChange?.(location);
    }
  };

  const centerOnUser = async () => {
    if (mapRef.current && userLocation) {
      mapRef.current.animateToRegion({
        latitude: userLocation.coords.latitude,
        longitude: userLocation.coords.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      }, 1000);
    } else {
      await getUserLocation();
    }
  };

  const fitToCoordinates = (coordinates: { latitude: number; longitude: number }[], options?: any) => {
    if (mapRef.current && coordinates.length > 0) {
      mapRef.current.fitToCoordinates(coordinates, {
        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
        animated: true,
        ...options,
      });
    }
  };

  return (
    <View style={styles.container}>
      {region ? (
        <MapView
          ref={mapRef}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          style={styles.map}
          initialRegion={region}
          region={region}
          showsUserLocation={showsUserLocation}
          showsMyLocationButton={false}
          showsCompass={showsCompass}
          showsScale={showsScale}
          showsBuildings={showsBuildings}
          showsTraffic={showsTraffic}
          showsIndoors={showsIndoors}
          loadingEnabled={loadingEnabled}
          onRegionChange={handleRegionChange}
          onRegionChangeComplete={handleRegionChangeComplete}
          onUserLocationChange={handleUserLocationChange}
          {...props}
        >
          {children}
        </MapView>
      ) : (
        <View style={styles.loadingContainer}>
          <Loading size="large" color={colors.primary} />
        </View>
      )}

      {showsMyLocationButton && (
        <TouchableOpacity
          style={styles.locationButton}
          onPress={centerOnUser}
          activeOpacity={0.8}
        >
          <Ionicons name="locate" size={24} color={colors.primary} />
        </TouchableOpacity>
      )}

      {showsCompass && Platform.OS === 'ios' && (
        <View style={styles.compassPlaceholder} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  locationButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  compassPlaceholder: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 40,
    height: 40,
  },
});