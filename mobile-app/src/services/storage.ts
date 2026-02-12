import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { manipulateAsync, SaveFormat, ImageResult } from 'expo-image-manipulator';
import { supabase } from './supabase';
import { Platform, Image } from 'react-native';

export interface UploadOptions {
  bucket: string;
  path?: string;
  compress?: boolean;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

export interface UploadResult {
  url: string;
  path: string;
  size: number;
  width?: number;
  height?: number;
}

export class StorageService {
  private static instance: StorageService;
  private baseDir = `${FileSystem.documentDirectory}nomad-compass/`;

  private constructor() {
    this.initializeStorage();
  }

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  private async initializeStorage() {
    // Create app directory structure
    const dirs = [
      this.baseDir,
      `${this.baseDir}uploads/`,
      `${this.baseDir}cache/`,
      `${this.baseDir}temp/`,
    ];

    for (const dir of dirs) {
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      }
    }
  }

  async pickImage(options?: {
    allowsEditing?: boolean;
    aspect?: [number, number];
    quality?: number;
  }): Promise<ImagePicker.ImagePickerAsset | null> {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options?.allowsEditing ?? true,
        aspect: options?.aspect ?? [4, 3],
        quality: options?.quality ?? 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0];
      }
      return null;
    } catch (error) {
      console.error('Error picking image:', error);
      throw error;
    }
  }

  async takePhoto(options?: {
    allowsEditing?: boolean;
    aspect?: [number, number];
    quality?: number;
  }): Promise<ImagePicker.ImagePickerAsset | null> {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options?.allowsEditing ?? true,
        aspect: options?.aspect ?? [4, 3],
        quality: options?.quality ?? 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0];
      }
      return null;
    } catch (error) {
      console.error('Error taking photo:', error);
      throw error;
    }
  }

  async compressImage(
    uri: string,
    options?: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
    }
  ): Promise<ImageResult> {
    const { maxWidth = 1200, maxHeight = 1200, quality = 0.7 } = options || {};

    try {
      const result = await manipulateAsync(
        uri,
        [{ resize: { width: maxWidth, height: maxHeight } }],
        { compress: quality, format: SaveFormat.JPEG }
      );

      return result;
    } catch (error) {
      console.error('Error compressing image:', error);
      throw error;
    }
  }

  async generateThumbnail(
    uri: string,
    maxSize: number = 300
  ): Promise<ImageResult> {
    try {
      const result = await manipulateAsync(
        uri,
        [{ resize: { width: maxSize, height: maxSize } }],
        { compress: 0.6, format: SaveFormat.JPEG }
      );

      return result;
    } catch (error) {
      console.error('Error generating thumbnail:', error);
      throw error;
    }
  }

  async uploadImage(
    uri: string,
    options: UploadOptions
  ): Promise<UploadResult> {
    try {
      // Compress image if needed
      let imageUri = uri;
      if (options.compress !== false) {
        const compressed = await this.compressImage(uri, {
          maxWidth: options.maxWidth,
          maxHeight: options.maxHeight,
          quality: options.quality,
        });
        imageUri = compressed.uri;
      }

      // Read file as blob
      const response = await fetch(imageUri);
      const blob = await response.blob();

      // Generate unique filename
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(7);
      const extension = uri.split('.').pop() || 'jpg';
      const filename = `${timestamp}-${random}.${extension}`;
      
      const filePath = options.path
        ? `${options.path}/${filename}`
        : filename;

      // Upload to Supabase
      const { data, error } = await supabase.storage
        .from(options.bucket)
        .upload(filePath, blob, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(options.bucket)
        .getPublicUrl(filePath);

      // Get image dimensions
      const dimensions = await this.getImageDimensions(imageUri);

      return {
        url: publicUrl,
        path: filePath,
        size: blob.size,
        width: dimensions.width,
        height: dimensions.height,
      };
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  async uploadMultipleImages(
    uris: string[],
    options: UploadOptions
  ): Promise<UploadResult[]> {
    const results: UploadResult[] = [];

    for (const uri of uris) {
      try {
        const result = await this.uploadImage(uri, options);
        results.push(result);
      } catch (error) {
        console.error('Error uploading image:', error);
        // Continue with other images
      }
    }

    return results;
  }

  async deleteImage(bucket: string, path: string) {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([path]);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  }

  async deleteMultipleImages(bucket: string, paths: string[]) {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove(paths);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting images:', error);
      throw error;
    }
  }

  async getImageDimensions(uri: string): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      Image.getSize(
        uri,
        (width, height) => resolve({ width, height }),
        (error) => reject(error)
      );
    });
  }

  async saveToCameraRoll(uri: string): Promise<boolean> {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      
      if (status !== 'granted') {
        console.log('Camera roll permission denied');
        return false;
      }

      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('Nomad Compass', asset, false);
      
      return true;
    } catch (error) {
      console.error('Error saving to camera roll:', error);
      return false;
    }
  }

  async clearCache() {
    try {
      const cacheDir = `${this.baseDir}cache/`;
      const cacheDirInfo = await FileSystem.getInfoAsync(cacheDir);
      
      if (cacheDirInfo.exists) {
        await FileSystem.deleteAsync(cacheDir);
        await FileSystem.makeDirectoryAsync(cacheDir);
      }
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  async getFileSize(uri: string): Promise<number> {
    try {
      const info = await FileSystem.getInfoAsync(uri);
  
      if (!info.exists || info.isDirectory) {
        return 0;
      }
  
      return info.size ?? 0;
    } catch (error) {
      console.error('Error getting file size:', error);
      return 0;
    }
  }
  

  async getLocalUri(remoteUrl: string): Promise<string | null> {
    try {
      const filename = remoteUrl.split('/').pop() || 'file';
      const localUri = `${this.baseDir}cache/${filename}`;

      // Check if file exists locally
      const localFileInfo = await FileSystem.getInfoAsync(localUri);
      
      if (localFileInfo.exists) {
        return localUri;
      }

      // Download file
      const downloadResult = await FileSystem.downloadAsync(remoteUrl, localUri);
      
      if (downloadResult.status === 200) {
        return downloadResult.uri;
      }

      return null;
    } catch (error) {
      console.error('Error getting local URI:', error);
      return null;
    }
  }
}

export const storageService = StorageService.getInstance();