import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { VanBadge } from './VanBadge';
import { TrustScore } from './TrustScore';

const { width } = Dimensions.get('window');

interface ProfileCardProps {
  user: {
    id: string;
    displayName: string;
    avatarUrl?: string;
    bio?: string;
    vanType?: string;
    vanName?: string;
    vanVerified: boolean;
    trustScore: number;
    vouchCount: number;
    interests?: string[];
    travelStyle?: string[];
    currentLocationName?: string;
    distance_miles?: number;
    compatibility_score?: number;
  };
  variant?: 'swipe' | 'compact' | 'detailed';
  onPress?: () => void;
  onLike?: () => void;
  onPass?: () => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  user,
  variant = 'compact',
  onPress,
  onLike,
  onPass,
}) => {
  if (variant === 'swipe') {
    return (
      <View style={styles.swipeContainer}>
        <Image
          source={{ uri: user.avatarUrl || 'https://via.placeholder.com/400' }}
          style={styles.swipeImage}
        />
        
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.swipeGradient}
        >
          <View style={styles.swipeContent}>
            <View style={styles.swipeHeader}>
              <Text style={styles.swipeName}>{user.displayName}</Text>
              {user.vanVerified && (
                <Ionicons name="checkmark-circle" size={24} color={colors.success} />
              )}
            </View>

            {user.currentLocationName && (
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={16} color={colors.white} />
                <Text style={styles.swipeLocation}>{user.currentLocationName}</Text>
                {user.distance_miles && (
                  <Text style={styles.swipeDistance}>
                    · {user.distance_miles.toFixed(1)} mi
                  </Text>
                )}
              </View>
            )}

            {user.bio && (
              <Text style={styles.swipeBio} numberOfLines={3}>
                {user.bio}
              </Text>
            )}

            {user.interests && user.interests.length > 0 && (
              <View style={styles.interestsContainer}>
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

            {user.compatibility_score && (
              <View style={styles.compatibilityBadge}>
                <Text style={styles.compatibilityText}>
                  {user.compatibility_score}% Match
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>

        <View style={styles.swipeActions}>
          <TouchableOpacity style={[styles.actionButton, styles.passButton]} onPress={onPass}>
            <Ionicons name="close" size={32} color={colors.danger} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.likeButton]} onPress={onLike}>
            <Ionicons name="heart" size={32} color={colors.success} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (variant === 'compact') {
    return (
      <TouchableOpacity style={styles.compactContainer} onPress={onPress}>
        <Avatar
          source={user.avatarUrl}
          name={user.displayName}
          size="lg"
          verified={user.vanVerified}
        />
        <View style={styles.compactInfo}>
          <View style={styles.compactHeader}>
            <Text style={styles.compactName}>{user.displayName}</Text>
            {user.vanVerified && (
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            )}
          </View>
          {user.currentLocationName && (
            <Text style={styles.compactLocation} numberOfLines={1}>
              {user.currentLocationName}
            </Text>
          )}
          {user.distance_miles && (
            <Text style={styles.compactDistance}>{user.distance_miles.toFixed(1)} mi away</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.detailedContainer}>
      <View style={styles.detailedHeader}>
        <Avatar
          source={user.avatarUrl}
          name={user.displayName}
          size="xl"
          verified={user.vanVerified}
        />
        <View style={styles.detailedTitle}>
          <Text style={styles.detailedName}>{user.displayName}</Text>
          {user.currentLocationName && (
            <Text style={styles.detailedLocation}>{user.currentLocationName}</Text>
          )}
        </View>
        <TrustScore score={user.trustScore} vouchCount={user.vouchCount} compact />
      </View>

      {user.vanType && (
        <VanBadge vanType={user.vanType} vanName={user.vanName} />
      )}

      {user.bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.bio}>{user.bio}</Text>
        </View>
      )}

      {user.interests && user.interests.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Interests</Text>
          <View style={styles.tagContainer}>
            {user.interests.map((interest, index) => (
              <Badge
                key={index}
                label={interest}
                variant="primary"
                size="sm"
              />
            ))}
          </View>
        </View>
      )}

      {user.travelStyle && user.travelStyle.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Travel Style</Text>
          <View style={styles.tagContainer}>
            {user.travelStyle.map((style, index) => (
              <Badge
                key={index}
                label={style}
                variant="secondary"
                size="sm"
              />
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Swipe variant
  swipeContainer: {
    width: width - 40,
    height: width * 1.2,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.white,
  },
  swipeImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  swipeGradient: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  swipeContent: {
    position: 'relative',
  },
  swipeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  swipeName: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.white,
    marginRight: spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  swipeLocation: {
    fontSize: typography.sizes.sm,
    color: colors.white,
    marginLeft: spacing.xs,
  },
  swipeDistance: {
    fontSize: typography.sizes.sm,
    color: colors.white,
    marginLeft: spacing.xs,
  },
  swipeBio: {
    fontSize: typography.sizes.sm,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.md,
  },
  interestBadge: {
    borderColor: colors.white,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  compatibilityBadge: {
    position: 'absolute',
    top: -40,
    right: 0,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  compatibilityText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: 'bold',
  },
  swipeActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'absolute',
    bottom: -80,
    left: 0,
    right: 0,
    padding: spacing.lg,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  passButton: {
    borderWidth: 2,
    borderColor: colors.danger,
  },
  likeButton: {
    borderWidth: 2,
    borderColor: colors.success,
  },

  // Compact variant
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  compactInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  compactName: {
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
    color: colors.text,
    marginRight: spacing.xs,
  },
  compactLocation: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  compactDistance: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    marginTop: spacing.xs,
  },

  // Detailed variant
  detailedContainer: {
    padding: spacing.lg,
  },
  detailedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  detailedTitle: {
    flex: 1,
    marginLeft: spacing.md,
  },
  detailedName: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  detailedLocation: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  bio: {
    fontSize: typography.sizes.md,
    color: colors.text,
    lineHeight: 24,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});