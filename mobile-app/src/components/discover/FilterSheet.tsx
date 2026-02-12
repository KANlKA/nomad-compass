import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { colors, spacing, typography } from '@/src/theme';
import { Button } from '../common/Button';
import { Chip } from '../common/Chip';
import { Divider } from '../common/Divider';

const { height } = Dimensions.get('window');

interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: FilterOptions) => void;
  initialFilters?: FilterOptions;
}

export interface FilterOptions {
  maxDistance: number;
  ageRange: [number, number];
  vanTypes: string[];
  travelStyles: string[];
  interests: string[];
  onlyVerified: boolean;
  minTrustScore: number;
}

const VAN_TYPES = [
  'Sprinter',
  'Transit',
  'ProMaster',
  'Class B RV',
  'School Bus',
  'Cargo Van',
  'Mini Van',
  'Truck Camper',
];

const TRAVEL_STYLES = [
  'Solo',
  'Couple',
  'Family',
  'With Pets',
  'Weekender',
  'Full Time',
  'Minimalist',
  'Luxury',
];

const INTERESTS = [
  'Hiking',
  'Surfing',
  'Photography',
  'Yoga',
  'Climbing',
  'Kayaking',
  'Mountain Biking',
  'Skiing',
  'Camping',
  'Van Building',
];

const FilterSheet: React.FC<FilterSheetProps> = ({
  visible,
  onClose,
  onApply,
  initialFilters,
}) => {
  const [filters, setFilters] = useState<FilterOptions>(
    initialFilters || {
      maxDistance: 50,
      ageRange: [18, 65],
      vanTypes: [],
      travelStyles: [],
      interests: [],
      onlyVerified: false,
      minTrustScore: 0,
    }
  );

  const [tempFilters, setTempFilters] = useState<FilterOptions>(filters);

  const handleApply = () => {
    setFilters(tempFilters);
    onApply(tempFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: FilterOptions = {
      maxDistance: 50,
      ageRange: [18, 65],
      vanTypes: [],
      travelStyles: [],
      interests: [],
      onlyVerified: false,
      minTrustScore: 0,
    };
    setTempFilters(resetFilters);
  };

  const toggleVanType = (type: string) => {
    setTempFilters((prev) => ({
      ...prev,
      vanTypes: prev.vanTypes.includes(type)
        ? prev.vanTypes.filter((t) => t !== type)
        : [...prev.vanTypes, type],
    }));
  };

  const toggleTravelStyle = (style: string) => {
    setTempFilters((prev) => ({
      ...prev,
      travelStyles: prev.travelStyles.includes(style)
        ? prev.travelStyles.filter((s) => s !== style)
        : [...prev.travelStyles, style],
    }));
  };

  const toggleInterest = (interest: string) => {
    setTempFilters((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
        
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Filters</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <Divider />

          {/* Content */}
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Distance */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Maximum Distance</Text>
                <Text style={styles.sectionValue}>
                  {tempFilters.maxDistance} miles
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={5}
                maximumValue={200}
                step={5}
                value={tempFilters.maxDistance}
                onValueChange={(value) =>
                  setTempFilters((prev) => ({ ...prev, maxDistance: value }))
                }
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>

            {/* Age Range */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Age Range</Text>
                <Text style={styles.sectionValue}>
                  {tempFilters.ageRange[0]} - {tempFilters.ageRange[1]}
                </Text>
              </View>
              <View style={styles.rangeContainer}>
                <Slider
                  style={styles.rangeSlider}
                  minimumValue={18}
                  maximumValue={100}
                  step={1}
                  value={tempFilters.ageRange[0]}
                  onValueChange={(value) =>
                    setTempFilters((prev) => ({
                      ...prev,
                      ageRange: [value, prev.ageRange[1]],
                    }))
                  }
                  minimumTrackTintColor={colors.primary}
                  maximumTrackTintColor={colors.border}
                  thumbTintColor={colors.primary}
                />
                <Slider
                  style={styles.rangeSlider}
                  minimumValue={18}
                  maximumValue={100}
                  step={1}
                  value={tempFilters.ageRange[1]}
                  onValueChange={(value) =>
                    setTempFilters((prev) => ({
                      ...prev,
                      ageRange: [prev.ageRange[0], value],
                    }))
                  }
                  minimumTrackTintColor={colors.primary}
                  maximumTrackTintColor={colors.border}
                  thumbTintColor={colors.primary}
                />
              </View>
            </View>

            {/* Van Types */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Van Type</Text>
              <View style={styles.chipContainer}>
                {VAN_TYPES.map((type) => (
                  <Chip
                    key={type}
                    label={type}
                    selected={tempFilters.vanTypes.includes(type)}
                    onPress={() => toggleVanType(type)}
                    style={styles.chip}
                  />
                ))}
              </View>
            </View>

            {/* Travel Styles */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Travel Style</Text>
              <View style={styles.chipContainer}>
                {TRAVEL_STYLES.map((style) => (
                  <Chip
                    key={style}
                    label={style}
                    selected={tempFilters.travelStyles.includes(style)}
                    onPress={() => toggleTravelStyle(style)}
                    style={styles.chip}
                  />
                ))}
              </View>
            </View>

            {/* Interests */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Interests</Text>
              <View style={styles.chipContainer}>
                {INTERESTS.map((interest) => (
                  <Chip
                    key={interest}
                    label={interest}
                    selected={tempFilters.interests.includes(interest)}
                    onPress={() => toggleInterest(interest)}
                    style={styles.chip}
                  />
                ))}
              </View>
            </View>

            {/* Trust Score */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Minimum Trust Score</Text>
                <Text style={styles.sectionValue}>
                  {tempFilters.minTrustScore}+
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={100}
                step={10}
                value={tempFilters.minTrustScore}
                onValueChange={(value) =>
                  setTempFilters((prev) => ({ ...prev, minTrustScore: value }))
                }
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.border}
                thumbTintColor={colors.primary}
              />
            </View>

            {/* Verified Only */}
            <TouchableOpacity
              style={styles.verifiedOption}
              onPress={() =>
                setTempFilters((prev) => ({
                  ...prev,
                  onlyVerified: !prev.onlyVerified,
                }))
              }
            >
              <View style={styles.verifiedContent}>
                <Ionicons
                  name="shield-checkmark"
                  size={24}
                  color={colors.primary}
                />
                <View style={styles.verifiedTextContainer}>
                  <Text style={styles.verifiedTitle}>
                    Show verified users only
                  </Text>
                  <Text style={styles.verifiedSubtitle}>
                    Only show users with verified vans
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.checkbox,
                  tempFilters.onlyVerified && styles.checkboxChecked,
                ]}
              >
                {tempFilters.onlyVerified && (
                  <Ionicons name="checkmark" size={16} color={colors.white} />
                )}
              </View>
            </TouchableOpacity>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Button
              title="Reset"
              variant="outline"
              onPress={handleReset}
              style={styles.resetButton}
            />
            <Button
              title="Apply Filters"
              onPress={handleApply}
              gradient
              style={styles.applyButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  container: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.9,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
  },
  content: {
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  sectionValue: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    fontWeight: '600',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  rangeContainer: {
    gap: spacing.sm,
  },
  rangeSlider: {
    width: '100%',
    height: 40,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  chip: {
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  verifiedOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  verifiedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  verifiedTextContainer: {
    marginLeft: spacing.md,
  },
  verifiedTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  verifiedSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  resetButton: {
    flex: 1,
  },
  applyButton: {
    flex: 2,
  },
});

export { FilterSheet };
export default FilterSheet;