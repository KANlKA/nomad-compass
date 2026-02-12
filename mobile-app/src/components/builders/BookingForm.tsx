import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors, spacing, typography } from '@/src/theme';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Divider } from '../common/Divider';

interface BookingFormProps {
  builder: {
    id: string;
    displayName: string;
    hourlyRate: number;
    minimumCharge?: number;
    travelFeePerMile?: number;
    averageRating: number;
    totalReviews: number;
  };
  request?: {
    id: string;
    title: string;
    budgetMin?: number;
    budgetMax?: number;
    locationName: string;
  };
  onSubmit: (data: BookingData) => void;
  onCancel: () => void;
}

export interface BookingData {
  proposalPrice: number;
  estimatedHours: number;
  startDate: Date;
  message: string;
  includesTravel: boolean;
  travelDistance?: number;
  travelFee?: number;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  builder,
  request,
  onSubmit,
  onCancel,
}) => {
  const [proposalPrice, setProposalPrice] = useState(
    request?.budgetMin?.toString() || builder.hourlyRate.toString()
  );
  const [estimatedHours, setEstimatedHours] = useState('4');
  const [startDate, setStartDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [message, setMessage] = useState('');
  const [includesTravel, setIncludesTravel] = useState(false);
  const [travelDistance, setTravelDistance] = useState('');

  const calculateTotal = () => {
    const laborCost = parseFloat(proposalPrice) * parseFloat(estimatedHours);
    const travelCost = includesTravel && travelDistance
      ? parseFloat(travelDistance) * (builder.travelFeePerMile || 0.5)
      : 0;
    return laborCost + travelCost;
  };

  const calculatePlatformFee = (total: number) => {
    return total * 0.15; // 15% platform fee
  };

  const handleSubmit = () => {
    if (!proposalPrice || !estimatedHours) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const total = calculateTotal();
    const platformFee = calculatePlatformFee(total);
    const yourEarnings = total - platformFee;

    onSubmit({
      proposalPrice: parseFloat(proposalPrice),
      estimatedHours: parseFloat(estimatedHours),
      startDate,
      message,
      includesTravel,
      travelDistance: includesTravel ? parseFloat(travelDistance) : undefined,
      travelFee: includesTravel && travelDistance
        ? parseFloat(travelDistance) * (builder.travelFeePerMile || 0.5)
        : undefined,
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card variant="elevated" padding="lg" style={styles.card}>
        <Text style={styles.title}>Submit Proposal</Text>
        
        {request && (
          <View style={styles.requestInfo}>
            <Text style={styles.requestTitle}>{request.title}</Text>
            <Text style={styles.requestLocation}>
              <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
              {' '}{request.locationName}
            </Text>
          </View>
        )}

        <Divider style={styles.divider} />

        {/* Builder Info */}
        <View style={styles.builderInfo}>
          <View style={styles.builderHeader}>
            <Ionicons name="construct" size={24} color={colors.primary} />
            <Text style={styles.builderName}>{builder.displayName}</Text>
          </View>
          <View style={styles.builderStats}>
            <View style={styles.stat}>
              <Ionicons name="star" size={14} color={colors.warning} />
              <Text style={styles.statText}>
                {builder.averageRating.toFixed(1)} ({builder.totalReviews})
              </Text>
            </View>
            <View style={styles.stat}>
              <Ionicons name="time" size={14} color={colors.textSecondary} />
              <Text style={styles.statText}>${builder.hourlyRate}/hr</Text>
            </View>
          </View>
        </View>

        {/* Pricing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pricing</Text>
          
          <Input
            label="Hourly Rate ($)"
            value={proposalPrice}
            onChangeText={setProposalPrice}
            keyboardType="decimal-pad"
            placeholder="Enter your hourly rate"
            leftIcon="cash-outline"
          />

          <Input
            label="Estimated Hours"
            value={estimatedHours}
            onChangeText={setEstimatedHours}
            keyboardType="decimal-pad"
            placeholder="How many hours will it take?"
            leftIcon="time-outline"
          />

          {builder.minimumCharge && (
            <Text style={styles.minimumCharge}>
              Minimum charge: ${builder.minimumCharge}
            </Text>
          )}
        </View>

        {/* Travel */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.travelOption}
            onPress={() => setIncludesTravel(!includesTravel)}
          >
            <View style={styles.travelOptionLeft}>
              <Ionicons
                name={includesTravel ? 'checkbox' : 'square-outline'}
                size={24}
                color={includesTravel ? colors.primary : colors.textSecondary}
              />
              <Text style={styles.travelOptionText}>
                Include travel fee
              </Text>
            </View>
            {builder.travelFeePerMile && (
              <Text style={styles.travelRate}>
                ${builder.travelFeePerMile}/mi
              </Text>
            )}
          </TouchableOpacity>

          {includesTravel && (
            <Input
              label="Travel Distance (miles)"
              value={travelDistance}
              onChangeText={setTravelDistance}
              keyboardType="decimal-pad"
              placeholder="Enter one-way distance"
              leftIcon="navigate-outline"
              style={styles.travelInput}
            />
          )}
        </View>

        {/* Schedule */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Schedule</Text>
          
          <TouchableOpacity
            style={styles.datePicker}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            <Text style={styles.dateText}>
              {startDate.toLocaleDateString()} at{' '}
              {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={startDate}
              mode="datetime"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) {
                  setStartDate(selectedDate);
                }
              }}
            />
          )}
        </View>

        {/* Message */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Message to Client</Text>
          <TextInput
            style={styles.messageInput}
            placeholder="Introduce yourself and explain why you're the best fit for this job..."
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Price Breakdown */}
        <Card variant="filled" padding="md" style={styles.breakdown}>
          <Text style={styles.breakdownTitle}>Price Breakdown</Text>
          
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Labor</Text>
            <Text style={styles.breakdownValue}>
              ${(parseFloat(proposalPrice || '0') * parseFloat(estimatedHours || '0')).toFixed(2)}
            </Text>
          </View>

          {includesTravel && travelDistance && (
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Travel Fee</Text>
              <Text style={styles.breakdownValue}>
                ${(parseFloat(travelDistance) * (builder.travelFeePerMile || 0.5)).toFixed(2)}
              </Text>
            </View>
          )}

          <Divider style={styles.breakdownDivider} />

          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownTotalLabel}>Total</Text>
            <Text style={styles.breakdownTotalValue}>
              ${calculateTotal().toFixed(2)}
            </Text>
          </View>

          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Platform Fee (15%)</Text>
            <Text style={styles.breakdownValue}>
              -${calculatePlatformFee(calculateTotal()).toFixed(2)}
            </Text>
          </View>

          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownEarningsLabel}>Your Earnings</Text>
            <Text style={styles.breakdownEarningsValue}>
              ${(calculateTotal() - calculatePlatformFee(calculateTotal())).toFixed(2)}
            </Text>
          </View>
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Cancel"
            variant="outline"
            onPress={onCancel}
            style={styles.cancelButton}
          />
          <Button
            title="Submit Proposal"
            onPress={handleSubmit}
            gradient
            style={styles.submitButton}
          />
        </View>

        <Text style={styles.disclaimer}>
          By submitting a proposal, you agree to our Terms of Service and agree that payment will be held in escrow until the job is completed.
        </Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    margin: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  requestInfo: {
    marginBottom: spacing.md,
  },
  requestTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  requestLocation: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    marginVertical: spacing.md,
  },
  builderInfo: {
    marginBottom: spacing.lg,
  },
  builderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  builderName: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text,
    marginLeft: spacing.sm,
  },
  builderStats: {
    flexDirection: 'row',
    marginLeft: spacing.xl,
    gap: spacing.md,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  minimumCharge: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  travelOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  travelOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  travelOptionText: {
    fontSize: typography.sizes.md,
    color: colors.text,
    marginLeft: spacing.sm,
  },
  travelRate: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: '600',
  },
  travelInput: {
    marginTop: spacing.sm,
  },
  datePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateText: {
    fontSize: typography.sizes.md,
    color: colors.text,
    marginLeft: spacing.sm,
  },
  messageInput: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text,
    minHeight: 100,
  },
  breakdown: {
    marginBottom: spacing.xl,
  },
  breakdownTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  breakdownLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  breakdownValue: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    fontWeight: '500',
  },
  breakdownTotalLabel: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  breakdownTotalValue: {
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
    color: colors.text,
  },
  breakdownEarningsLabel: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.success,
  },
  breakdownEarningsValue: {
    fontSize: typography.sizes.md,
    fontWeight: 'bold',
    color: colors.success,
  },
  breakdownDivider: {
    marginVertical: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
  disclaimer: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});