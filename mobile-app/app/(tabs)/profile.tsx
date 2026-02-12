import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/src/stores/authStore';
import { useUserStore } from '@/src/stores/userStore';
import { colors, spacing, typography } from '@/src/theme';
import ProfileGallery from '@/src/components/profile/ProfileGallery';
import VanBadge from '@/src/components/profile/VanBadge';
import TrustScore from '@/src/components/profile/TrustScore';
import Button from '@/src/components/common/Button';

export default function ProfileScreen() {
  const { signOut } = useAuthStore();
  const { currentUser, profile } = useUserStore();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleUpgradeSubscription = () => {
    router.push('/(modals)/subscription');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <Image
            source={{
              uri: profile?.avatarUrl || 'https://i.pravatar.cc/200',
            }}
            style={styles.avatar}
          />
          {currentUser?.vanVerified && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={32} color={colors.success} />
            </View>
          )}
        </View>

        <Text style={styles.displayName}>{profile?.displayName}</Text>
        <Text style={styles.location}>
          {profile?.currentLocation?.name || 'Location not set'}
        </Text>

        {/* Trust Score */}
        <TrustScore
          score={currentUser?.trustScore || 0}
          vouchCount={currentUser?.vouchCount || 0}
        />

        {/* Van Badge */}
        {profile?.vanType && (
          <VanBadge
            vanType={profile.vanType}
            vanName={profile.vanName}
          />
        )}

        {/* Bio */}
        {profile?.bio && (
          <Text style={styles.bio}>{profile.bio}</Text>
        )}

        {/* Photo Gallery */}
        {profile?.vanPhotos && profile.vanPhotos.length > 0 && (
          <ProfileGallery photos={profile.vanPhotos} />
        )}

        {/* Edit Profile Button */}
        <Button
          title="Edit Profile"
          onPress={() => {
            // TODO: Navigate to edit profile
          }}
          variant="secondary"
          style={styles.editButton}
        />
      </View>

      {/* Subscription Card */}
      <View style={styles.subscriptionCard}>
        <View style={styles.subscriptionHeader}>
          <View>
            <Text style={styles.subscriptionTitle}>
              {currentUser?.subscriptionTier === 'free'
                ? 'Free Plan'
                : currentUser?.subscriptionTier === 'road_warrior'
                ? 'Road Warrior'
                : 'Builder Pro'}
            </Text>
            <Text style={styles.subscriptionSubtitle}>
              {currentUser?.subscriptionTier === 'free'
                ? 'Upgrade for more features'
                : 'Premium member'}
            </Text>
          </View>
          <Ionicons
            name={
              currentUser?.subscriptionTier === 'free'
                ? 'trophy-outline'
                : 'trophy'
            }
            size={32}
            color={colors.primary}
          />
        </View>

        {currentUser?.subscriptionTier === 'free' && (
          <Button
            title="Upgrade to Premium"
            onPress={handleUpgradeSubscription}
            style={styles.upgradeButton}
          />
        )}
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {currentUser?.verifiedMeetupCount || 0}
          </Text>
          <Text style={styles.statLabel}>Meetups</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {currentUser?.vouchCount || 0}
          </Text>
          <Text style={styles.statLabel}>Vouches</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {profile?.profile_views || 0}
          </Text>
          <Text style={styles.statLabel}>Views</Text>
        </View>
      </View>

      {/* Menu Items */}
      <View style={styles.menuSection}>
        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="heart-outline" size={24} color={colors.text} />
          <Text style={styles.menuItemText}>My Matches</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="calendar-outline" size={24} color={colors.text} />
          <Text style={styles.menuItemText}>My Activities</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="shield-checkmark-outline" size={24} color={colors.text} />
          <Text style={styles.menuItemText}>Safety & Privacy</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="help-circle-outline" size={24} color={colors.text} />
          <Text style={styles.menuItemText}>Help & Support</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Sign Out */}
      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
        <Ionicons name="log-out-outline" size={24} color={colors.danger} />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Version 1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl + 10,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    color: colors.text,
  },
  settingsButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.xl,
    borderRadius: 16,
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: colors.white,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.white,
    borderRadius: 16,
  },
  displayName: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  location: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  bio: {
    fontSize: typography.sizes.md,
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  editButton: {
    marginTop: spacing.lg,
    width: '100%',
  },
  subscriptionCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  subscriptionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text,
  },
  subscriptionSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  upgradeButton: {
    marginTop: spacing.sm,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  menuSection: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuItemText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.text,
    marginLeft: spacing.md,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
    gap: spacing.sm,
  },
  signOutText: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.danger,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  footerText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
});