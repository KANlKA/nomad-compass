import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Polyline, Marker, Circle } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme';
import { GeoUtils } from '@/src/utils/geo';

interface RouteOverlayProps {
  route: Array<{
    latitude: number;
    longitude: number;
    location: string;
    arrivalDate?: string;
  }>;
  color?: string;
  width?: number;
  showMarkers?: boolean;
  showStartEnd?: boolean;
  showDistance?: boolean;
  dashed?: boolean;
}

export const RouteOverlay: React.FC<RouteOverlayProps> = ({
  route,
  color = colors.primary,
  width = 3,
  showMarkers = true,
  showStartEnd = true,
  showDistance = false,
  dashed = false,
}) => {
  const [totalDistance, setTotalDistance] = useState(0);

  useEffect(() => {
    if (showDistance) {
      calculateTotalDistance();
    }
  }, [route]);

  const calculateTotalDistance = () => {
    let distance = 0;
    for (let i = 0; i < route.length - 1; i++) {
      const from = route[i];
      const to = route[i + 1];
      distance += GeoUtils.calculateDistance(
        from.latitude,
        from.longitude,
        to.latitude,
        to.longitude
      );
    }
    setTotalDistance(distance);
  };

  if (route.length < 2) return null;

  return (
    <>
      {/* Route line */}
      <Polyline
        coordinates={route}
        strokeColor={color}
        strokeWidth={width}
        lineDashPattern={dashed ? [5, 5] : undefined}
        lineCap="round"
        lineJoin="round"
      />

      {/* Route markers */}
      {showMarkers &&
        route.map((point, index) => (
          <Marker
            key={`route-${index}`}
            coordinate={{
              latitude: point.latitude,
              longitude: point.longitude,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.markerContainer}>
              <View
                style={[
                  styles.marker,
                  {
                    backgroundColor: index === 0 ? colors.success : colors.primary,
                    borderColor: colors.white,
                  },
                ]}
              >
                {index === 0 ? (
                  <Ionicons name="flag" size={14} color={colors.white} />
                ) : index === route.length - 1 ? (
                  <Ionicons name="flag" size={14} color={colors.white} />
                ) : (
                  <Text style={styles.markerText}>{index}</Text>
                )}
              </View>
              {point.location && (
                <View style={styles.label}>
                  <Text style={styles.labelText} numberOfLines={1}>
                    {point.location}
                  </Text>
                </View>
              )}
            </View>
          </Marker>
        ))}

      {/* Start/End markers */}
      {showStartEnd && (
        <>
          <Circle
            center={{
              latitude: route[0].latitude,
              longitude: route[0].longitude,
            }}
            radius={20}
            strokeColor={colors.success}
            strokeWidth={2}
            fillColor="rgba(76, 175, 80, 0.1)"
          />
          <Circle
            center={{
              latitude: route[route.length - 1].latitude,
              longitude: route[route.length - 1].longitude,
            }}
            radius={20}
            strokeColor={colors.danger}
            strokeWidth={2}
            fillColor="rgba(244, 67, 54, 0.1)"
          />
        </>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  markerText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  label: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
    maxWidth: 120,
  },
  labelText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '500',
  },
});