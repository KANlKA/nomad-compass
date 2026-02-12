import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useActivities } from '@/src/hooks/useActivities';
import { colors, spacing, typography } from '@/src/theme';
import Button from '@/src/components/common/Button';

const ACTIVITY_TYPES = [
  { id: 'hiking', label: 'Hiking', icon: 'walk' },
  { id: 'surfing', label: 'Surfing', icon: 'water' },
  { id: 'campfire', label: 'Campfire', icon: 'flame' },
  { id: 'meal', label: 'Meal', icon: 'restaurant' },
  { id: 'skill_share', label: 'Skill Share', icon: 'school' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
];

export default function CreateActivityScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [activityType, setActivityType] = useState('hiking');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [maxAttendees, setMaxAttendees] = useState('10');
  const [loading, setLoading] = useState(false);

  const { createActivity } = useActivities();

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    setLoading(true);
    try {
      await createActivity({
        title: title.trim(),
        description: description.trim(),
        activity_type: activityType,
        start_time: date.toISOString(),
        max_attendees: parseInt(maxAttendees) || 10,
      });

      Alert.alert('Success', 'Activity created!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not create activity');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Title */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Sunrise Hike at Delicate Arch"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Description */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Share details about the activity..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Activity Type */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Activity Type *</Text>
          <View style={styles.typeGrid}>
            {ACTIVITY_TYPES.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.typeButton,
                  activityType === type.id && styles.typeButtonActive,
                ]}
                onPress={() => setActivityType(type.id)}
              >
                <Ionicons
                  name={type.icon as any}
                  size={24}
                  color={
                    activityType === type.id ? colors.white : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.typeButtonText,
                    activityType === type.id && styles.typeButtonTextActive,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date & Time */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Date & Time *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={colors.text} />
            <Text style={styles.dateButtonText}>
              {date.toLocaleString()}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="datetime"
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) setDate(selectedDate);
              }}
            />
          )}
        </View>

        {/* Max Attendees */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Max Attendees</Text>
          <TextInput
            style={styles.input}
            placeholder="10"
            value={maxAttendees}
            onChangeText={setMaxAttendees}
            keyboardType="number-pad"
          />
        </View>

        {/* Create Button */}
        <Button
          title={loading ? 'Creating...' : 'Create Activity'}
          onPress={handleCreate}
          disabled={loading}
          style={styles.createButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeButton: {
    flex: 1,
    minWidth: '30%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    gap: spacing.xs,
  },
  typeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  typeButtonTextActive: {
    color: colors.white,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    gap: spacing.sm,
  },
  dateButtonText: {
    fontSize: typography.sizes.md,
    color: colors.text,
  },
  createButton: {
    marginTop: spacing.xl,
  },
});