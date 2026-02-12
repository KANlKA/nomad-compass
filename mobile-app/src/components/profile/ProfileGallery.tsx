import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  FlatList,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '@/src/theme';

const { width, height } = Dimensions.get('window');

interface ProfileGalleryProps {
  photos: string[];
  onAddPhoto?: () => void;
  onDeletePhoto?: (index: number) => void;
  editable?: boolean;
}

const ProfileGallery: React.FC<ProfileGalleryProps> = ({
  photos,
  onAddPhoto,
  onDeletePhoto,
  editable = false,
}) => {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  const renderPhoto = ({ item, index }: { item: string; index: number }) => (
    <TouchableOpacity
      style={styles.photoContainer}
      onPress={() => setSelectedPhotoIndex(index)}
    >
      <Image source={{ uri: item }} style={styles.photo} />
      
      {editable && onDeletePhoto && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDeletePhoto(index)}
        >
          <Ionicons name="close-circle" size={24} color={colors.danger} />
        </TouchableOpacity>
      )}
      
      {index === 0 && (
        <View style={styles.primaryBadge}>
          <Text style={styles.primaryText}>Primary</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderFullscreenImage = () => {
    if (selectedPhotoIndex === null) return null;

    return (
      <Modal
        visible={true}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedPhotoIndex(null)}
      >
        <View style={styles.fullscreenContainer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedPhotoIndex(null)}
          >
            <Ionicons name="close" size={32} color={colors.white} />
          </TouchableOpacity>

          <FlatList
            data={photos}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={selectedPhotoIndex}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            renderItem={({ item }) => (
              <View style={styles.fullscreenImageContainer}>
                <Image source={{ uri: item }} style={styles.fullscreenImage} />
              </View>
            )}
            keyExtractor={(_, index) => index.toString()}
          />

          <View style={styles.pagination}>
            <Text style={styles.paginationText}>
              {selectedPhotoIndex + 1} / {photos.length}
            </Text>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Van Photos</Text>
        {editable && (
          <TouchableOpacity onPress={onAddPhoto} style={styles.addButton}>
            <Ionicons name="add-circle" size={24} color={colors.primary} />
            <Text style={styles.addButtonText}>Add Photo</Text>
          </TouchableOpacity>
        )}
      </View>

      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="images-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.emptyText}>No photos yet</Text>
          {editable && (
            <TouchableOpacity style={styles.emptyAddButton} onPress={onAddPhoto}>
              <Text style={styles.emptyAddButtonText}>Upload Photos</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scrollView}
        >
          {photos.map((photo, index) => (
            <View key={index} style={styles.photoWrapper}>
              {renderPhoto({ item: photo, index })}
            </View>
          ))}
        </ScrollView>
      )}

      {renderFullscreenImage()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    marginLeft: spacing.xs,
    fontWeight: '600',
  },
  scrollView: {
    flexGrow: 0,
  },
  photoWrapper: {
    marginRight: spacing.md,
  },
  photoContainer: {
    position: 'relative',
    width: 120,
    height: 120,
    borderRadius: 8,
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  deleteButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: colors.white,
    borderRadius: 12,
  },
  primaryBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.primary,
    paddingVertical: 4,
    alignItems: 'center',
  },
  primaryText: {
    color: colors.white,
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  emptyAddButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  emptyAddButtonText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
  fullscreenContainer: {
    flex: 1,
    backgroundColor: colors.black,
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImageContainer: {
    width,
    height,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: width,
    height: height * 0.8,
    resizeMode: 'contain',
  },
  pagination: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
  },
  paginationText: {
    color: colors.white,
    fontSize: typography.sizes.sm,
  },
});

export { ProfileGallery };
export default ProfileGallery;