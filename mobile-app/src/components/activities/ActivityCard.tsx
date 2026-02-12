import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography } from '@/src/theme';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';

const { width } = Dimensions.get('window');

interface ActivityCardProps {
  activity: {
    id: string;
    title: string;
    activityType: string;
    locationName: string;
    startTime: string;
    currentAttendees: number;
    maxAttendees: number;
    distance_miles?: number;
    creator: {
      displayName: string;
      avatarUrl?: string;
      vanVerified: boolean;
    };
    isFull?: boolean;
    costPerPerson?: number;
    difficultyLevel?: string;
  };
  onPress: () => void;
  variant?: 'grid' | 'list';
}

const ActivityCard: React.FC<ActivityCardProps> = ({
  activity,
  onPress,
  variant = 'list',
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
    const colors: Record<string, string> = {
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
    return colors[type] || colors.primary;
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return `Tomorrow at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) + 
             ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  };

  const spotsLeft = activity.maxAttendees - activity.currentAttendees;
  const activityColor = getActivityColor(activity.activityType);

  if (variant === 'grid') {
    return (
      <TouchableOpacity
        style={[styles.gridContainer, { width: (width - spacing.lg * 3) / 2 }]}
        onPress={onPress}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={[activityColor, activityColor + 'CC']}
          style={styles.gridGradient}
        >
          <View style={styles.gridIcon}>
            <Ionicons
              name={getActivityIcon(activity.activityType) as any}
              size={32}
              color={colors.white}
            />
          </View>

          <Text style={styles.gridTitle} numberOfLines={2}>
            {activity.title}
          </Text>

          <View style={styles.gridDetails}>
            <View style={styles.gridDetailRow}>
              <Ionicons name="time" size={12} color={colors.white} />
              <Text style={styles.gridDetailText} numberOfLines={1}>
                {formatTime(activity.startTime)}
              </Text>
            </View>

            <View style={styles.gridDetailRow}>
              <Ionicons name="people" size={12} color={colors.white} />
              <Text style={styles.gridDetailText}>
                {activity.currentAttendees}/{activity.maxAttendees}
              </Text>
            </View>
          </View>

          {spotsLeft > 0 && spotsLeft < 5 && (
            <Badge
              label={`${spotsLeft} spots left`}
              variant="warning"
              size="sm"
              style={styles.spotsBadge}
            />
          )}

          {spotsLeft === 0 && (
            <Badge
              label="Full"
              variant="danger"
              size="sm"
              style={styles.spotsBadge}
            />
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.listContainer}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={[styles.iconContainer, { backgroundColor: activityColor + '15' }]}>
        <Ionicons
          name={getActivityIcon(activity.activityType) as any}
          size={24}
          color={activityColor}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {activity.title}
          </Text>
          {activity.isFull ? (
            <Badge label="Full" variant="danger" size="sm" />
          ) : (
            <Badge
              label={`${activity.currentAttendees}/${activity.maxAttendees}`}
              variant="primary"
              size="sm"
            />
          )}
        </View>

        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.detailText} numberOfLines={1}>
              {activity.locationName}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.detailText} numberOfLines={1}>
              {formatTime(activity.startTime)}
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.creator}>
            <Avatar
              source={activity.creator.avatarUrl}
              name={activity.creator.displayName}
              size="xs"
              verified={activity.creator.vanVerified}
            />
            <Text style={styles.creatorName} numberOfLines={1}>
              {activity.creator.displayName}
            </Text>
          </View>

          <View style={styles.meta}>
            {activity.distance_miles && (
              <View style={styles.metaItem}>
                <Ionicons name="location" size={12} color={colors.primary} />
                <Text style={styles.metaText}>
                  {activity.distance_miles.toFixed(1)} mi
                </Text>
              </View>
            )}
            {activity.costPerPerson ? (
              <View style={styles.metaItem}>
                <Ionicons name="cash" size={12} color={colors.success} />
                <Text style={styles.metaText}>${activity.costPerPerson}</Text>
              </View>
            ) : (
              <View style={styles.metaItem}>
                <Ionicons name="gift" size={12} color={colors.success} />
                <Text style={styles.metaText}>Free</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // List variant
  listContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginRight: spacing.sm,
  },
  details: {
    marginBottom: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  detailText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  creator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  creatorName: {
    fontSize: typography.sizes.xs,
    color: colors.text,
    marginLeft: spacing.xs,
    fontWeight: '500',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginLeft: 2,
  },

  // Grid variant
  gridContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  gridGradient: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  gridIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  gridTitle: {
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: spacing.xs,
  },
  gridDetails: {
    gap: 2,
  },
  gridDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gridDetailText: {
    fontSize: typography.sizes.xs,
    color: colors.white,
    marginLeft: spacing.xs,
  },
  spotsBadge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
});

export { ActivityCard };
export default ActivityCard;