import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Badge } from '../common/Badge';
import { Avatar } from '../common/Avatar';

interface ActivityMarkerProps {
  activity: {
    id: string;
    title: string;
    activityType: string;
    location: {
      latitude: number;
      longitude: number;
      name: string;
    };
    startTime: string;
    currentAttendees: number;
    maxAttendees: number;
    creator?: {
      displayName: string;
      avatarUrl?: string;
    };
    distance_miles?: number;
  };
  onPress?: () => void;
}

const ActivityMarker: React.FC<ActivityMarkerProps> = ({
  activity,
  onPress,
}) => {
  const getActivityIcon = (type: string) => {
    const icons: Record<string, string> = {
      hiking: 'walk',
      surfing: 'water',
      campfire: 'flame',
      meal: 'restaurant',
      skill_share: 'school',
      climbing: 'trending-up',
      kayaking: 'boat',
      photography: 'camera',
      yoga: 'body',
      other: 'ellipsis-horizontal',
    };
    return icons[type] || 'calendar';
  };

  const getActivityColor = (type: string) => {
    const activityColors: Record<string, string> = {
      hiking: '#4CAF50',
      surfing: '#2196F3',
      campfire: '#FF9800',
      meal: '#9C27B0',
      skill_share: '#3F51B5',
      climbing: '#795548',
      kayaking: '#009688',
      photography: '#607D8B',
      yoga: '#E91E63',
      other: '#757575',
    };
    return activityColors[type] || colors.primary;
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const spotsLeft = activity.maxAttendees - activity.currentAttendees;

  return (
    <Marker
      coordinate={{
        latitude: activity.location.latitude,
        longitude: activity.location.longitude,
      }}
      onPress={onPress}
      anchor={{ x: 0.5, y: 0.5 }}
    >
      <View style={styles.markerContainer}>
        <View
          style={[
            styles.marker,
            { backgroundColor: getActivityColor(activity.activityType) },
          ]}
        >
          <Ionicons
            name={getActivityIcon(activity.activityType) as any}
            size={18}
            color={colors.white}
          />
        </View>
        {spotsLeft < 5 && spotsLeft > 0 && (
          <View style={styles.spotsBadge}>
            <Text style={styles.spotsText}>{spotsLeft}</Text>
          </View>
        )}
        {spotsLeft === 0 && (
          <View style={[styles.spotsBadge, styles.fullBadge]}>
            <Text style={styles.spotsText}>Full</Text>
          </View>
        )}
      </View>

      <Callout tooltip>
        <View style={styles.calloutContainer}>
          <View style={styles.calloutHeader}>
            <View
              style={[
                styles.calloutIcon,
                { backgroundColor: getActivityColor(activity.activityType) },
              ]}
            >
              <Ionicons
                name={getActivityIcon(activity.activityType) as any}
                size={20}
                color={colors.white}
              />
            </View>
            <View style={styles.calloutTitleContainer}>
              <Text style={styles.calloutTitle} numberOfLines={2}>
                {activity.title}
              </Text>
              <Text style={styles.calloutLocation} numberOfLines={1}>
                {activity.location.name}
              </Text>
            </View>
          </View>

          <View style={styles.calloutDetails}>
            <View style={styles.detailRow}>
              <Ionicons name="time" size={14} color={colors.textSecondary} />
              <Text style={styles.detailText}>
                {formatTime(activity.startTime)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Ionicons name="people" size={14} color={colors.textSecondary} />
              <Text style={styles.detailText}>
                {activity.currentAttendees}/{activity.maxAttendees} attending
              </Text>
            </View>

            {activity.distance_miles && (
              <View style={styles.detailRow}>
                <Ionicons name="location" size={14} color={colors.textSecondary} />
                <Text style={styles.detailText}>
                  {activity.distance_miles.toFixed(1)} mi away
                </Text>
              </View>
            )}
          </View>

          {activity.creator && (
            <View style={styles.creatorContainer}>
              <Avatar
                source={activity.creator.avatarUrl}
                name={activity.creator.displayName}
                size="xs"
              />
              <Text style={styles.creatorText}>
                Hosted by {activity.creator.displayName}
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.viewButton} onPress={onPress}>
            <Text style={styles.viewButtonText}>View Details</Text>
          </TouchableOpacity>
        </View>
      </Callout>
    </Marker>
  );
};

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  marker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  spotsBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: colors.warning,
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 2,
    borderColor: colors.white,
  },
  fullBadge: {
    backgroundColor: colors.danger,
  },
  spotsText: {
    color: colors.white,
    fontSize: typography.sizes.xs,
    fontWeight: 'bold',
  },
  calloutContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.md,
    width: 240,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  calloutHeader: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  calloutIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  calloutTitleContainer: {
    flex: 1,
  },
  calloutTitle: {
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 2,
  },
  calloutLocation: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  calloutDetails: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: typography.sizes.xs,
    color: colors.text,
    marginLeft: spacing.xs,
  },
  creatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  creatorText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
    flex: 1,
  },
  viewButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    borderRadius: 6,
    alignItems: 'center',
  },
  viewButtonText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
});

export { ActivityMarker };
export default ActivityMarker;