import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';

interface UserMarkerProps {
  user: {
    id: string;
    displayName: string;
    avatarUrl?: string;
    vanVerified: boolean;
    currentLocation?: {
      latitude: number;
      longitude: number;
    };
    activity?: string;
    trustScore?: number;
  };
  onPress?: () => void;
  isCurrentUser?: boolean;
}

const UserMarker: React.FC<UserMarkerProps> = ({
  user,
  onPress,
  isCurrentUser = false,
}) => {
  if (!user.currentLocation) return null;

  return (
    <Marker
      coordinate={{
        latitude: user.currentLocation.latitude,
        longitude: user.currentLocation.longitude,
      }}
      onPress={onPress}
      anchor={{ x: 0.5, y: 0.5 }}
    >
      <View style={styles.markerContainer}>
        {isCurrentUser ? (
          <View style={styles.currentUserMarker}>
            <Ionicons name="locate" size={20} color={colors.white} />
          </View>
        ) : (
          <View style={styles.userMarker}>
            <Avatar
              source={user.avatarUrl}
              name={user.displayName}
              size="sm"
              verified={user.vanVerified}
            />
          </View>
        )}
        
        {user.activity && !isCurrentUser && (
          <View style={styles.activityIndicator}>
            <Ionicons name="calendar" size={12} color={colors.white} />
          </View>
        )}
      </View>

      <Callout tooltip>
        <View style={styles.calloutContainer}>
          <View style={styles.calloutHeader}>
            <Avatar
              source={user.avatarUrl}
              name={user.displayName}
              size="sm"
            />
            <View style={styles.calloutInfo}>
              <Text style={styles.calloutName}>{user.displayName}</Text>
              {user.vanVerified && (
                <Badge
                  label="Verified"
                  variant="success"
                  size="sm"
                  icon="checkmark-circle"
                />
              )}
            </View>
          </View>

          {user.trustScore && (
            <View style={styles.trustScore}>
              <Ionicons name="shield" size={14} color={colors.success} />
              <Text style={styles.trustScoreText}>
                Trust Score: {user.trustScore}
              </Text>
            </View>
          )}

          {user.activity && (
            <View style={styles.activity}>
              <Ionicons name="calendar" size={14} color={colors.primary} />
              <Text style={styles.activityText}>{user.activity}</Text>
            </View>
          )}

          <TouchableOpacity style={styles.viewButton} onPress={onPress}>
            <Text style={styles.viewButtonText}>View Profile</Text>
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
  userMarker: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  currentUserMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  activityIndicator: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  calloutContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.md,
    minWidth: 200,
    maxWidth: 250,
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
  calloutInfo: {
    flex: 1,
    marginLeft: spacing.sm,
    justifyContent: 'center',
  },
  calloutName: {
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 2,
  },
  trustScore: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  trustScoreText: {
    fontSize: typography.sizes.xs,
    color: colors.success,
    marginLeft: 4,
  },
  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  activityText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    marginLeft: 4,
    flex: 1,
  },
  viewButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 6,
    alignItems: 'center',
  },
  viewButtonText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
});

export { UserMarker };
export default UserMarker;