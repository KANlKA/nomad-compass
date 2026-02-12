import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { supabase } from '@/src/services/supabase';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { Platform } from 'react-native';

export const useImageUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    return {
      camera: cameraStatus === 'granted',
      library: libraryStatus === 'granted',
    };
  };

  const pickImage = async (options?: {
    allowsEditing?: boolean;
    aspect?: [number, number];
    quality?: number;
  }) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options?.allowsEditing ?? true,
        aspect: options?.aspect ?? [4, 3],
        quality: options?.quality ?? 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0];
      }
      return null;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const takePhoto = async (options?: {
    allowsEditing?: boolean;
    aspect?: [number, number];
    quality?: number;
  }) => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options?.allowsEditing ?? true,
        aspect: options?.aspect ?? [4, 3],
        quality: options?.quality ?? 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0];
      }
      return null;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const compressImage = async (uri: string, maxWidth: number = 1200, maxHeight: number = 1200) => {
    try {
      const manipulatedImage = await manipulateAsync(
        uri,
        [{ resize: { width: maxWidth, height: maxHeight } }],
        { compress: 0.7, format: SaveFormat.JPEG }
      );
      return manipulatedImage.uri;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const uploadImage = async (
    uri: string,
    bucket: string,
    path?: string,
    onProgress?: (progress: number) => void
  ): Promise<string> => {
    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      // Compress image first
      const compressedUri = await compressImage(uri);
      
      // Read file as blob
      const response = await fetch(compressedUri);
      const blob = await response.blob();
      
      // Generate unique filename
      const fileExt = uri.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = path ? `${path}/${fileName}` : fileName;

      // Upload with Supabase storage
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filePath, blob, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      setProgress(100);
      return publicUrl;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const uploadMultipleImages = async (
    uris: string[],
    bucket: string,
    path?: string
  ): Promise<string[]> => {
    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      const uploadedUrls: string[] = [];
      
      for (let i = 0; i < uris.length; i++) {
        const url = await uploadImage(uris[i], bucket, path);
        uploadedUrls.push(url);
        setProgress(((i + 1) / uris.length) * 100);
      }

      return uploadedUrls;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const deleteImage = async (bucket: string, path: string) => {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([path]);

      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const getImageDimensions = async (uri: string): Promise<{ width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      Image.getSize(
        uri,
        (width: number, height: number) => resolve({ width, height }),
        (error: Error) => reject(error)
      );
    });
  };

  const generateThumbnail = async (uri: string, maxSize: number = 300) => {
    try {
      const dimensions = await getImageDimensions(uri);
      const aspectRatio = dimensions.width / dimensions.height;
      
      let width = maxSize;
      let height = maxSize / aspectRatio;
      
      if (height > maxSize) {
        height = maxSize;
        width = maxSize * aspectRatio;
      }

      const thumbnail = await manipulateAsync(
        uri,
        [{ resize: { width: Math.round(width), height: Math.round(height) } }],
        { compress: 0.6, format: SaveFormat.JPEG }
      );

      return thumbnail.uri;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return {
    uploading,
    progress,
    error,
    requestPermissions,
    pickImage,
    takePhoto,
    compressImage,
    uploadImage,
    uploadMultipleImages,
    deleteImage,
    generateThumbnail,
    getImageDimensions,
  };
};