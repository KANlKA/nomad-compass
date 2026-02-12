import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '@/src/stores/authStore';
import { colors, spacing, typography } from '@/src/theme';
import Button from '@/src/components/common/Button';
import Loading from '@/src/components/common/Loading';

export default function VerifyVanScreen() {
  const [vanPhoto, setVanPhoto] = useState<string | null>(null);
  const [documentPhoto, setDocumentPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { uploadVanVerification } = useAuthStore();

  const pickImage = async (type: 'van' | 'document') => {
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
      if (type === 'van') {
        setVanPhoto(result.assets[0].uri);
      } else {
        setDocumentPhoto(result.assets[0].uri);
      }
    }
  };

  const handleSubmit = async () => {
    if (!vanPhoto) {
      Alert.alert('Required', 'Please upload a photo of your van');
      return;
    }

    setLoading(true);
    try {
      await uploadVanVerification(vanPhoto, documentPhoto);
      Alert.alert(
        'Submitted!',
        'Your van verification is under review. You can start using the app now.',
        [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
      );
    } catch (error: any) {
      Alert.alert('Upload Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSkipForNow = () => {
    Alert.alert(
      'Skip Verification?',
      'You can verify your van later in settings. Some features may be limited.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Skip', onPress: () => router.replace('/(tabs)') },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.emoji}>🚐</Text>
          <Text style={styles.title}>Verify Your Van</Text>
          <Text style={styles.subtitle}>
            Help us keep the community authentic by verifying your van
          </Text>
        </View>

        {/* Van Photo Upload */}
        <View style={styles.uploadSection}>
          <Text style={styles.sectionTitle}>Van Photo *</Text>
          <Text style={styles.sectionSubtitle}>
            Upload a clear photo of your van (exterior)
          </Text>

          <TouchableOpacity
            style={styles.uploadBox}
            onPress={() => pickImage('van')}
          >
            {vanPhoto ? (
              <Image source={{ uri: vanPhoto }} style={styles.previewImage} />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <Text style={styles.uploadIcon}>📷</Text>
                <Text style={styles.uploadText}>Tap to upload photo</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Document Upload (Optional) */}
        <View style={styles.uploadSection}>
          <Text style={styles.sectionTitle}>
            Registration or Insurance (Optional)
          </Text>
          <Text style={styles.sectionSubtitle}>
            Speeds up verification process
          </Text>

          <TouchableOpacity
            style={styles.uploadBox}
            onPress={() => pickImage('document')}
          >
            {documentPhoto ? (
              <Image
                source={{ uri: documentPhoto }}
                style={styles.previewImage}
              />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <Text style={styles.uploadIcon}>📄</Text>
                <Text style={styles.uploadText}>Tap to upload document</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Why verify?</Text>
          <Text style={styles.infoText}>
            ✓ Verified badge on your profile{'\n'}
            ✓ Higher trust score{'\n'}
            ✓ Access to all features{'\n'}
            ✓ Better matches
          </Text>
        </View>

        {/* Buttons */}
        <Button
          title={loading ? 'Submitting...' : 'Submit for Verification'}
          onPress={handleSubmit}
          disabled={loading || !vanPhoto}
          style={styles.submitButton}
        />

        <TouchableOpacity
          style={styles.skipButton}
          onPress={handleSkipForNow}
          disabled={loading}
        >
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </View>

      {loading && <Loading />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    paddingTop: spacing.xxl + 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  emoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  uploadSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  uploadBox: {
    height: 200,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  uploadIcon: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  uploadText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  infoBox: {
    backgroundColor: colors.primary + '10',
    padding: spacing.lg,
    borderRadius: 12,
    marginBottom: spacing.xl,
  },
  infoTitle: {
    fontSize: typography.sizes.md,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  infoText: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    lineHeight: 22,
  },
  submitButton: {
    marginBottom: spacing.md,
  },
  skipButton: {
    padding: spacing.md,
    alignItems: 'center',
  },
  skipText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
  },
});