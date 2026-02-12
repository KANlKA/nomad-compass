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
import { useBuilders } from '@/src/hooks/useBuilders';
import { colors, spacing, typography } from '@/src/theme';
import BuilderCard from '@/src/components/builders/BuilderCard';
import ServiceCard from '@/src/components/builders/ServiceCard';
import EmptyState from '@/src/components/common/EmptyState';

type TabType = 'builders' | 'requests';

export default function BuildersScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('builders');
  const { builders, requests, loading, refetch } = useBuilders();

  const renderBuilder = ({ item }: any) => (
    <BuilderCard
      builder={item}
      onPress={() => {
        // TODO: Navigate to builder profile
      }}
    />
  );

  const renderRequest = ({ item }: any) => (
    <ServiceCard
      request={item}
      onPress={() => {
        // TODO: Navigate to request detail
      }}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Builder Marketplace</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push('/(modals)/create-request')}
        >
          <Ionicons name="add-circle" size={28} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'builders' && styles.tabActive]}
          onPress={() => setActiveTab('builders')}
        >
          <Ionicons
            name="people"
            size={20}
            color={activeTab === 'builders' ? colors.white : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'builders' && styles.tabTextActive,
            ]}
          >
            Find Builders
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'requests' && styles.tabActive]}
          onPress={() => setActiveTab('requests')}
        >
          <Ionicons
            name="construct"
            size={20}
            color={activeTab === 'requests' ? colors.white : colors.textSecondary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'requests' && styles.tabTextActive,
            ]}
          >
            Help Requests
          </Text>
        </TouchableOpacity>
      </View>

      {/* Info Banner */}
      <View style={styles.infoBanner}>
        <Ionicons name="information-circle" size={20} color={colors.primary} />
        <Text style={styles.infoBannerText}>
          {activeTab === 'builders'
            ? 'Find verified van builders and mechanics near you'
            : 'Browse help requests from fellow van lifers'}
        </Text>
      </View>

      {/* Content */}
      {activeTab === 'builders' ? (
        <FlatList
          data={builders}
          renderItem={renderBuilder}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refetch} />
          }
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title="No builders found"
              message="Check back later for builders in your area"
            />
          }
        />
      ) : (
        <FlatList
          data={requests}
          renderItem={renderRequest}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refetch} />
          }
          ListEmptyComponent={
            <EmptyState
              icon="construct-outline"
              title="No help requests"
              message="Be the first to post a request!"
              actionText="Post Request"
              onAction={() => router.push('/(modals)/create-request')}
            />
          }
        />
      )}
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
    flex: 1,
  },
  createButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: 8,
    gap: spacing.xs,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.white,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '10',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: 8,
    gap: spacing.sm,
  },
  infoBannerText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
});