import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useActivities } from '@/src/hooks/useActivities';
import { colors, spacing, typography } from '@/src/theme';
import ActivityCard from '@/src/components/activities/ActivityCard';
import EmptyState from '@/src/components/common/EmptyState';

export default function ActivitiesScreen() {
  const [filter, setFilter] = useState<'all' | 'nearby' | 'mine'>('nearby');
  const { activities, loading, refetch } = useActivities(filter);

  const renderActivity = ({ item }: any) => (
    <ActivityCard
      activity={item}
      onPress={() => {
        // TODO: Navigate to activity detail
      }}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Activities</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push('/(modals)/create-activity')}
        >
          <Ionicons name="add-circle" size={28} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'nearby' && styles.filterTabActive]}
          onPress={() => setFilter('nearby')}
        >
          <Ionicons
            name="location-outline"
            size={20}
            color={filter === 'nearby' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.filterTabText,
              filter === 'nearby' && styles.filterTabTextActive,
            ]}
          >
            Nearby
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}
        >
          <Ionicons
            name="grid-outline"
            size={20}
            color={filter === 'all' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.filterTabText,
              filter === 'all' && styles.filterTabTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterTab, filter === 'mine' && styles.filterTabActive]}
          onPress={() => setFilter('mine')}
        >
          <Ionicons
            name="person-outline"
            size={20}
            color={filter === 'mine' ? colors.primary : colors.textSecondary}
          />
          <Text
            style={[
              styles.filterTabText,
              filter === 'mine' && styles.filterTabTextActive,
            ]}
          >
            My Activities
          </Text>
        </TouchableOpacity>
      </View>

      {/* Activities List */}
      <FlatList
        data={activities}
        renderItem={renderActivity}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refetch} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            title="No activities yet"
            message={
              filter === 'mine'
                ? 'Create your first activity!'
                : 'No activities in your area'
            }
            actionText={filter === 'mine' ? 'Create Activity' : undefined}
            onAction={
              filter === 'mine'
                ? () => router.push('/(modals)/create-activity')
                : undefined
            }
          />
        }
      />
    </View>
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
  createButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.white,
    gap: spacing.xs,
  },
  filterTabActive: {
    backgroundColor: colors.primary + '20',
  },
  filterTabText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterTabTextActive: {
    color: colors.primary,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
});