import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMatches } from '@/src/hooks/useMatches';
import { colors, spacing, typography } from '@/src/theme';
import SwipeCard from '@/src/components/discover/SwipeCard';
import MatchModal from '@/src/components/discover/MatchModal';
import FilterSheet, { FilterOptions } from '@/src/components/discover/FilterSheet';
import EmptyState from '@/src/components/common/EmptyState';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;

export default function DiscoverScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mode, setMode] = useState<'dating' | 'friends'>('friends');
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [matchedUser, setMatchedUser] = useState<any>(null);

  const { potentialMatches, swipe, loading } = useMatches(mode);

  const position = useRef(new Animated.ValueXY()).current;
  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-10deg', '0deg', '10deg'],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SCREEN_WIDTH / 4],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 4, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          handleSwipe('like');
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          handleSwipe('pass');
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  const handleSwipe = async (action: 'like' | 'pass' | 'super_like') => {
    if (!potentialMatches[currentIndex]) return;

    const currentUser = potentialMatches[currentIndex];

    // Animate card off screen
    Animated.timing(position, {
      toValue: {
        x: action === 'pass' ? -SCREEN_WIDTH * 1.5 : SCREEN_WIDTH * 1.5,
        y: 0,
      },
      duration: 250,
      useNativeDriver: false,
    }).start(() => {
      position.setValue({ x: 0, y: 0 });
      setCurrentIndex(currentIndex + 1);
    });

    // Process swipe
    try {
      const result = await swipe(currentUser.id, action, mode);
      
      if (result.matched) {
        setMatchedUser(currentUser);
        setShowMatchModal(true);
      }
    } catch (error) {
      console.error('Swipe error:', error);
    }
  };

  const renderCard = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Finding awesome people...</Text>
        </View>
      );
    }

    if (!potentialMatches.length || currentIndex >= potentialMatches.length) {
      return (
        <EmptyState
          icon="people-outline"
          title="No more profiles"
          message="Check back later for new people!"
        />
      );
    }

    const user = potentialMatches[currentIndex];

    return (
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.card,
          {
            transform: [{ translateX: position.x }, { translateY: position.y }, { rotate }],
          },
        ]}
      >
        <SwipeCard user={user} />

        {/* Like/Nope Labels */}
        <Animated.View style={[styles.likeLabel, { opacity: likeOpacity }]}>
          <Text style={styles.likeLabelText}>LIKE</Text>
        </Animated.View>
        <Animated.View style={[styles.nopeLabel, { opacity: nopeOpacity }]}>
          <Text style={styles.nopeLabelText}>PASS</Text>
        </Animated.View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Discover</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setShowFilters(true)}
          >
            <Ionicons name="options-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Mode Toggle */}
      <View style={styles.modeToggle}>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'friends' && styles.modeButtonActive]}
          onPress={() => setMode('friends')}
        >
          <Text
            style={[
              styles.modeButtonText,
              mode === 'friends' && styles.modeButtonTextActive,
            ]}
          >
            Friends
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'dating' && styles.modeButtonActive]}
          onPress={() => setMode('dating')}
        >
          <Text
            style={[
              styles.modeButtonText,
              mode === 'dating' && styles.modeButtonTextActive,
            ]}
          >
            Dating
          </Text>
        </TouchableOpacity>
      </View>

      {/* Card Stack */}
      <View style={styles.cardContainer}>{renderCard()}</View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.passButton]}
          onPress={() => handleSwipe('pass')}
        >
          <Ionicons name="close" size={32} color={colors.danger} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.superLikeButton]}
          onPress={() => handleSwipe('super_like')}
        >
          <Ionicons name="star" size={28} color={colors.warning} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.likeButton]}
          onPress={() => handleSwipe('like')}
        >
          <Ionicons name="heart" size={32} color={colors.success} />
        </TouchableOpacity>
      </View>

      {/* Match Modal */}
      {matchedUser && (
        <MatchModal
          visible={showMatchModal}
          user={matchedUser}
          onClose={() => setShowMatchModal(false)}
          onMessage={() => {
            setShowMatchModal(false);
            // Navigate to chat
          }}
          onKeepBrowsing={() => setShowMatchModal(false)}
        />
      )}

      {/* Filter Sheet */}
      <FilterSheet
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={(filters: FilterOptions) => {
          // Apply filters
          setShowFilters(false);
        }}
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
  headerActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeToggle: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 4,
  },
  modeButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: 8,
  },
  modeButtonActive: {
    backgroundColor: colors.primary,
  },
  modeButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  modeButtonTextActive: {
    color: colors.white,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: SCREEN_WIDTH - 40,
    height: SCREEN_HEIGHT * 0.65,
    position: 'absolute',
  },
  likeLabel: {
    position: 'absolute',
    top: 50,
    right: 40,
    backgroundColor: colors.success,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    transform: [{ rotate: '15deg' }],
  },
  likeLabelText: {
    color: colors.white,
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
  },
  nopeLabel: {
    position: 'absolute',
    top: 50,
    left: 40,
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    transform: [{ rotate: '-15deg' }],
  },
  nopeLabelText: {
    color: colors.white,
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: spacing.xl + 20,
    gap: spacing.lg,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  passButton: {
    borderWidth: 2,
    borderColor: colors.danger,
  },
  superLikeButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: colors.warning,
  },
  likeButton: {
    borderWidth: 2,
    borderColor: colors.success,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
  },
});