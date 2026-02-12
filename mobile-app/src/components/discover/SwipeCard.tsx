import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Badge } from '../common/Badge';
import { Avatar } from '../common/Avatar';

const { width } = Dimensions.get('window');

interface SwipeCardProps {
  user: {
    id: string;
    displayName: string;
    avatarUrl?: string;
    bio?: string;
    vanType?: string;
    vanName?: string;
    vanVerified: boolean;
    trustScore: number;
    interests?: string[];
    travelStyle?: string[];
    currentLocationName?: string;
    distance_miles?: number;
    compatibility_score?: number;
  };
  onPress?: () => void;
}

const SwipeCard: React.FC<SwipeCardProps> = ({ user, onPress }) => {
  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return colors.success;
    if (score >= 60) return colors.warning;
    if (score >= 40) return colors.info;
    return colors.danger;
  };

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.95}
      onPress={onPress}
    >
      <Image
        source={{
          uri: user.avatarUrl || 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=400',
        }}
        style={styles.image}
      />

      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.9)']}
        locations={[0.5, 1]}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          {user.vanVerified && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          )}
          
          {user.compatibility_score && (
            <View
              style={[
                styles.compatibilityBadge,
                { backgroundColor: getCompatibilityColor(user.compatibility_score) },
              ]}
            >
              <Text style={styles.compatibilityText}>
                {user.compatibility_score}% Match
              </Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{user.displayName}</Text>
            <Text style={styles.age}>24</Text>
          </View>

          {user.currentLocationName && (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={14} color={colors.white} />
              <Text style={styles.locationText}>{user.currentLocationName}</Text>
              {user.distance_miles && (
                <Text style={styles.distanceText}>
                  · {user.distance_miles.toFixed(1)} mi
                </Text>
              )}
            </View>
          )}

          {user.vanType && (
            <View style={styles.vanRow}>
              <Ionicons name="car-outline" size={14} color={colors.white} />
              <Text style={styles.vanText}>
                {user.vanName ? `${user.vanName} (${user.vanType})` : user.vanType}
              </Text>
            </View>
          )}

          {user.bio && (
            <Text style={styles.bio} numberOfLines={3}>
              {user.bio}
            </Text>
          )}

          {user.interests && user.interests.length > 0 && (
            <View style={styles.interests}>
              {user.interests.slice(0, 3).map((interest, index) => (
                <Badge
                  key={index}
                  label={interest}
                  variant="outline"
                  size="sm"
                  style={styles.interestBadge}
                  textStyle={{ color: colors.white }}
                />
              ))}
              {user.interests.length > 3 && (
                <Badge
                  label={`+${user.interests.length - 3}`}
                  variant="outline"
                  size="sm"
                  style={styles.interestBadge}
                  textStyle={{ color: colors.white }}
                />
              )}
            </View>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width - 40,
    height: width * 1.3,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  verifiedText: {
    color: colors.white,
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    marginLeft: 4,
  },
  compatibilityBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  compatibilityText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: 'bold',
  },
  content: {
    gap: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.xs,
  },
  name: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.white,
    marginRight: spacing.xs,
  },
  age: {
    fontSize: typography.sizes.lg,
    color: colors.white,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: typography.sizes.sm,
    color: colors.white,
    marginLeft: 4,
  },
  distanceText: {
    fontSize: typography.sizes.sm,
    color: colors.white,
    marginLeft: 4,
  },
  vanRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vanText: {
    fontSize: typography.sizes.sm,
    color: colors.white,
    marginLeft: 4,
  },
  bio: {
    fontSize: typography.sizes.sm,
    color: colors.white,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  interests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  interestBadge: {
    borderColor: colors.white,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
});

export { SwipeCard };
export default SwipeCard;