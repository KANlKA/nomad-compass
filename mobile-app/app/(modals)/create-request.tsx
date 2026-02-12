import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useBuilders } from '@/src/hooks/useBuilders';
import { colors, spacing, typography } from '@/src/theme';
import Button from '@/src/components/common/Button';

const REQUEST_CATEGORIES = [
  { id: 'electrical', label: 'Electrical', icon: 'flash' },
  { id: 'plumbing', label: 'Plumbing', icon: 'water' },
  { id: 'carpentry', label: 'Carpentry', icon: 'hammer' },
  { id: 'solar', label: 'Solar', icon: 'sunny' },
  { id: 'mechanical', label: 'Mechanical', icon: 'cog' },
  { id: 'other', label: 'Other', icon: 'construct' },
];

const URGENCY_LEVELS = [
  { id: 'low', label: 'Low', color: colors.success },
  { id: 'normal', label: 'Normal', color: colors.primary },
  { id: 'high', label: 'High', color: colors.warning },
  { id: 'emergency', label: 'Emergency', color: colors.danger },
];

export default function CreateRequestScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('electrical');
  const [urgency, setUrgency] = useState('normal');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [neededByDate, setNeededByDate] = useState('');
  const [location, setLocation] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const { createServiceRequest } = useBuilders();

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotos([...photos, result.assets[0].uri]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Please describe what you need help with');
      return;
    }
    if (!location.trim()) {
      Alert.alert('Error', 'Please enter your location');
      return;
    }

    setLoading(true);
    try {
      await createServiceRequest({
        title: title.trim(),
        description: description.trim(),
        category,
        urgency,
        budget_min: budgetMin ? parseFloat(budgetMin) : undefined,
        budget_max: budgetMax ? parseFloat(budgetMax) : undefined,
        needed_by_date: neededByDate,
        location_name: location,
        photos,
      });

      Alert.alert('Success', 'Your request has been posted!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Title */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>What do you need help with? *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Solar panel installation"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Description */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe the work needed in detail..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
        </View>

        {/* Category */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Category *</Text>
          <View style={styles.categoryGrid}>
            {REQUEST_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryButton,
                  category === cat.id && styles.categoryButtonActive,
                ]}
                onPress={() => setCategory(cat.id)}
              >
                <Ionicons
                  name={cat.icon as any}
                  size={24}
                  color={category === cat.id ? colors.white : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.categoryButtonText,
                    category === cat.id && styles.categoryButtonTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Urgency */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Urgency Level</Text>
          <View style={styles.urgencyContainer}>
            {URGENCY_LEVELS.map((level) => (
              <TouchableOpacity
                key={level.id}
                style={[
                  styles.urgencyButton,
                  urgency === level.id && styles.urgencyButtonActive,
                  { borderColor: level.color },
                  urgency === level.id && { backgroundColor: level.color + '20' },
                ]}
                onPress={() => setUrgency(level.id)}
              >
                <Text
                  style={[
                    styles.urgencyButtonText,
                    urgency === level.id && { color: level.color },
                  ]}
                >
                  {level.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Budget Range */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Budget Range (Optional)</Text>
          <View style={styles.budgetRow}>
            <TextInput
              style={[styles.input, styles.budgetInput]}
              placeholder="$ Min"
              value={budgetMin}
              onChangeText={setBudgetMin}
              keyboardType="decimal-pad"
            />
            <Text style={styles.budgetSeparator}>-</Text>
            <TextInput
              style={[styles.input, styles.budgetInput]}
              placeholder="$ Max"
              value={budgetMax}
              onChangeText={setBudgetMax}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        {/* Needed By Date */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Needed By (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., March 15, 2026"
            value={neededByDate}
            onChangeText={setNeededByDate}
          />
        </View>

        {/* Location */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Your Location *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Moab, UT"
            value={location}
            onChangeText={setLocation}
          />
          <Text style={styles.hintText}>
            Enter the city/area where you need service
          </Text>
        </View>

        {/* Photos */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Photos (Optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.photoRow}>
              {photos.map((photo, index) => (
                <View key={index} style={styles.photoContainer}>
                  <Image source={{ uri: photo }} style={styles.photo} />
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => removePhoto(index)}
                  >
                    <Ionicons name="close-circle" size={24} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity style={styles.addPhotoButton} onPress={pickImage}>
                <Ionicons name="camera-outline" size={32} color={colors.primary} />
                <Text style={styles.addPhotoText}>Add Photo</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* Submit Button */}
        <Button
          title={loading ? 'Posting Request...' : 'Post Help Request'}
          onPress={handleCreate}
          disabled={loading}
          style={styles.submitButton}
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
    marginBottom: spacing.xl,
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
    minHeight: 120,
  },
  hintText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryButton: {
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
  categoryButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  categoryButtonTextActive: {
    color: colors.white,
  },
  urgencyContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  urgencyButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: 20,
    alignItems: 'center',
  },
  urgencyButtonActive: {
    backgroundColor: colors.primary + '10',
  },
  urgencyButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  budgetInput: {
    flex: 1,
  },
  budgetSeparator: {
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
  },
  photoRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  photoContainer: {
    position: 'relative',
    width: 100,
    height: 100,
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removePhotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: colors.white,
    borderRadius: 12,
  },
  addPhotoButton: {
    width: 100,
    height: 100,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  addPhotoText: {
    fontSize: typography.sizes.xs,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  submitButton: {
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
  },
});