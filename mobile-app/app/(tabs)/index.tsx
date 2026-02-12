import { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { router } from 'expo-router';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useLocationStore } from '@/src/stores/locationStore';
import { useNearbyUsers } from '@/src/hooks/useNearbyUsers';
import { colors, spacing } from '@/src/theme';
import UserMarker from '@/src/components/map/UserMarker';
import ActivityMarker from '@/src/components/map/ActivityMarker';

export default function MapScreen() {
  const { currentLocation, isLoading } = useLocationStore();
  const { users, activities, refetch } = useNearbyUsers();
  const [mapRegion, setMapRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });

  useEffect(() => {
    if (currentLocation) {
      setMapRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      });
    }
  }, [currentLocation]);

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_DEFAULT}
        style={styles.map}
        region={mapRegion}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {/* Nearby Users */}
        {users.map((user) => (
          <UserMarker
            key={user.id}
            user={user}
            onPress={() =>
              router.push({
                pathname: '/(modals)/user-profile',
                params: { userId: user.id },
              })
            }
          />
        ))}

        {/* Nearby Activities */}
        {activities.map((activity) => (
          <ActivityMarker
            key={activity.id}
            activity={activity}
            onPress={() => {
              // TODO: Navigate to activity detail
            }}
          />
        ))}
      </MapView>

      {/* Floating Buttons */}
      <View style={styles.floatingButtons}>
        {/* Create Activity Button */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push('/(modals)/create-activity')}
        >
          <Ionicons name="add" size={24} color={colors.white} />
          <Text style={styles.createButtonText}>Create Activity</Text>
        </TouchableOpacity>

        {/* Recenter Button */}
        <TouchableOpacity
          style={styles.recenterButton}
          onPress={() => {
            if (currentLocation) {
              setMapRegion({
                ...mapRegion,
                latitude: currentLocation.latitude,
                longitude: currentLocation.longitude,
              });
            }
          }}
        >
          <Ionicons name="locate" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Filter Toggle */}
      <View style={styles.filterContainer}>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="people-outline" size={20} color={colors.primary} />
          <Text style={styles.filterText}>Users</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="calendar-outline" size={20} color={colors.primary} />
          <Text style={styles.filterText}>Activities</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  floatingButtons: {
    position: 'absolute',
    bottom: 100,
    right: spacing.lg,
    gap: spacing.md,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  createButtonText: {
    color: colors.white,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  recenterButton: {
    width: 48,
    height: 48,
    backgroundColor: colors.white,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  filterContainer: {
    position: 'absolute',
    top: 60,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    gap: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  filterText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});