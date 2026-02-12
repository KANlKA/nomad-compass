import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useUserStore } from '@/src/stores/userStore';
import { useMatches } from '@/src/hooks/useMatches';
import { colors, spacing, typography } from '@/src/theme';
import Button from '@/src/components/common/Button';
import TrustScore from '@/src/components/profile/TrustScore';
import VanBadge from '@/src/components/profile/VanBadge';

export default function UserProfileScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { fetchUserProfile } = useUserStore();
  const { sendLike, sendSuperLike } = useMatches();

  useEffect(() => {
    loadUser();
  }, [userId]);

  const loadUser = async () => {
    try {
      const profile = await fetchUserProfile(userId);
      setUser(profile);
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      const result = await sendLike(userId);
      if (result.matched) {
        Alert.alert("It's a Match!", `You and ${user.display_name} liked each other!`, [
          { text: 'Keep Browsing' },
          { text: 'Message', onPress: () => router.push(`/(modals)/chat?id=${result.matchId}`) },
        ]);
      }
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Could not send like');
    }
  };

  const handleSuperLike = async () => {
    try {
      await sendSuperLike(userId);
      Alert.alert('Super Like Sent!', `${user.display_name} will know you super liked them.`);
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Could not send super like');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading profile...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text>User not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header Image */}
      <View style={styles.header}>
        <Image
          source={{ uri: user.avatar_url || 'https://i.pravatar.cc/400' }}
          style={styles.headerImage}
        />
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.white} />
        </TouchableOpacity>
      </View>

      {/* Profile Info */}
      <View style={styles.content}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{user.display_name}</Text>
          {user.van_verified && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            </View>
          )}
        </View>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.location}>
            {user.current_location_name || 'Location not shared'}
          </Text>
        </View>

        {/* Trust Score */}
        <TrustScore score={user.trust_score || 0} vouchCount={user.vouch_count || 0} />

        {/* Van Info */}
        {user.van_type && (
          <VanBadge vanType={user.van_type} vanName={user.van_name} />
        )}

        {/* Bio */}
        {user.bio && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bio}>{user.bio}</Text>
          </View>
        )}

        {/* Interests */}
        {user.interests && user.interests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interests</Text>
            <View style={styles.tagContainer}>
              {user.interests.map((interest: string, index: number) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{interest}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Travel Style */}
        {user.travel_style && user.travel_style.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Travel Style</Text>
            <View style={styles.tagContainer}>
              {user.travel_style.map((style: string, index: number) => (
                <View key={index} style={[styles.tag, styles.travelTag]}>
                  <Text style={styles.tagText}>{style}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Van Photos */}
        {user.van_photos && user.van_photos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Van Photos</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.photoRow}>
                {user.van_photos.map((photo: string, index: number) => (
                  <Image key={index} source={{ uri: photo }} style={styles.vanPhoto} />
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Like"
            onPress={handleLike}
            icon={<Ionicons name="heart" size={20} color={colors.white} />}
            style={styles.likeButton}
          />
          <TouchableOpacity style={styles.superLikeButton} onPress={handleSuperLike}>
            <Ionicons name="star" size={24} color={colors.warning} />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    position: 'relative',
    height: 300,
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: spacing.xl,
    right: spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: spacing.lg,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  name: {
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    color: colors.text,
  },
  verifiedBadge: {
    marginLeft: spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  location: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  section: {
    marginTop: spacing.xl,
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
  tag: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  travelTag: {
    backgroundColor: colors.secondary + '20',
  },
  tagText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: '600',
  },
  photoRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  vanPhoto: {
    width: 200,
    height: 150,
    borderRadius: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
  },
  likeButton: {
    flex: 1,
    backgroundColor: colors.success,
  },
  superLikeButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.warning,
    justifyContent: 'center',
    alignItems: 'center',
  },
});