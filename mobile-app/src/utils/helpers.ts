import { Platform, Linking } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { GeoUtils } from './geo';

export class Helpers {
  // Deep linking
  static async openLink(url: string): Promise<boolean> {
    const supported = await Linking.canOpenURL(url);
    
    if (supported) {
      await Linking.openURL(url);
      return true;
    }
    
    return false;
  }

  static async openEmail(email: string, subject?: string, body?: string): Promise<boolean> {
    const url = `mailto:${email}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body || '')}`;
    return this.openLink(url);
  }

  static async openPhone(phone: string): Promise<boolean> {
    return this.openLink(`tel:${phone}`);
  }

  static async openSMS(phone: string, message?: string): Promise<boolean> {
    return this.openLink(`sms:${phone}${message ? `?body=${encodeURIComponent(message)}` : ''}`);
  }

  static async openMaps(latitude: number, longitude: number, label?: string): Promise<boolean> {
    const scheme = Platform.select({
      ios: 'maps:',
      android: 'geo:',
    });
    
    const url = Platform.select({
      ios: `${scheme}0,0?q=${latitude},${longitude}(${encodeURIComponent(label || 'Location')})`,
      android: `${scheme}${latitude},${longitude}?q=${latitude},${longitude}(${encodeURIComponent(label || 'Location')})`,
    });
    
    return this.openLink(url!);
  }

  static async openDirections(latitude: number, longitude: number): Promise<boolean> {
    const url = Platform.select({
      ios: `http://maps.apple.com/?daddr=${latitude},${longitude}`,
      android: `google.navigation:q=${latitude},${longitude}`,
    });
    
    return this.openLink(url!);
  }

  // Clipboard
  static async copyToClipboard(text: string): Promise<void> {
    await Clipboard.setStringAsync(text);
  }

  static async pasteFromClipboard(): Promise<string> {
    return await Clipboard.getStringAsync();
  }

  // File sharing
  static async shareFile(uri: string, options?: { title?: string; message?: string }): Promise<void> {
    const isAvailable = await Sharing.isAvailableAsync();
    
    if (isAvailable) {
      await Sharing.shareAsync(uri, {
        mimeType: 'image/jpeg',
        dialogTitle: options?.title,
        UTI: 'image/jpeg',
      });
    }
  }

  static async shareText(text: string, title?: string): Promise<void> {
    await Sharing.shareAsync(text, {
      dialogTitle: title,
    });
  }

  // File operations
  static async downloadFile(url: string, filename: string): Promise<string> {
    const downloadResumable = FileSystem.createDownloadResumable(
      url,
      FileSystem.documentDirectory + filename
    );
    
    const result = await downloadResumable.downloadAsync();
    if (!result) {
      throw new Error('Download failed');
    }
    return result.uri;
  }

  static async deleteFile(uri: string): Promise<void> {
    await FileSystem.deleteAsync(uri);
  }

  static async fileExists(uri: string): Promise<boolean> {
    const info = await FileSystem.getInfoAsync(uri);
    return info.exists;
  }

  // Debounce
  static debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: ReturnType<typeof setTimeout>;
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  // Throttle
  static throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  // Memoize
  static memoize<T extends (...args: any[]) => any>(func: T): T {
    const cache = new Map();
    
    return ((...args: any[]) => {
      const key = JSON.stringify(args);
      
      if (cache.has(key)) {
        return cache.get(key);
      }
      
      const result = func(...args);
      cache.set(key, result);
      return result;
    }) as T;
  }

  // Retry with exponential backoff
  static async retry<T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
  ): Promise<T> {
    let lastError: Error;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;
        await new Promise(resolve => 
          setTimeout(resolve, delay * Math.pow(2, i))
        );
      }
    }
    
    throw lastError!;
  }

  // Group array by key
  static groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
    return array.reduce((result, item) => {
      const groupKey = String(item[key]);
      result[groupKey] = result[groupKey] || [];
      result[groupKey].push(item);
      return result;
    }, {} as Record<string, T[]>);
  }

  // Sort array by multiple criteria
  static sortBy<T>(
    array: T[],
    criteria: Array<{
      key: keyof T;
      order?: 'asc' | 'desc';
      type?: 'string' | 'number' | 'date';
    }>
  ): T[] {
    return [...array].sort((a, b) => {
      for (const { key, order = 'asc', type = 'string' } of criteria) {
        let aVal = a[key];
        let bVal = b[key];
        
        if (type === 'date') {
          aVal = new Date(aVal as any).getTime() as any;
          bVal = new Date(bVal as any).getTime() as any;
        }
        
        if (aVal < bVal) return order === 'asc' ? -1 : 1;
        if (aVal > bVal) return order === 'asc' ? 1 : -1;
      }
      
      return 0;
    });
  }

  // Unique array
  static unique<T>(array: T[]): T[] {
    return [...new Set(array)];
  }

  // Chunk array
  static chunk<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    
    return chunks;
  }

  // Flatten array
  static flatten<T>(array: any[]): T[] {
    return array.reduce((flat, item) => {
      return flat.concat(Array.isArray(item) ? this.flatten(item) : item);
    }, []);
  }

  // Pick object properties
  static pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
    return keys.reduce((result, key) => {
      if (key in obj) {
        result[key] = obj[key];
      }
      return result;
    }, {} as Pick<T, K>);
  }

  // Omit object properties
  static omit<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
    const result = { ...obj };
    keys.forEach(key => delete result[key]);
    return result;
  }

  // Deep clone
  static deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }

  // Sleep
  static sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Generate random string
  static randomString(length: number = 8): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return result;
  }

  // Truncate text
  static truncate(text: string, maxLength: number = 100, suffix: string = '...'): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - suffix.length) + suffix;
  }

  // Capitalize first letter
  static capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }

  // Title case
  static titleCase(text: string): string {
    return text
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  // Slugify
  static slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // Strip HTML
  static stripHtml(html: string): string {
    return html.replace(/<[^>]*>?/gm, '');
  }

  // Email validation
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Phone validation
  static isValidPhone(phone: string): boolean {
    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return phoneRegex.test(phone);
  }

  // URL validation
  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // Parse query string
  static parseQueryString(query: string): Record<string, string> {
    return query
      .replace(/^\?/, '')
      .split('&')
      .reduce((params, param) => {
        const [key, value] = param.split('=');
        params[decodeURIComponent(key)] = decodeURIComponent(value || '');
        return params;
      }, {} as Record<string, string>);
  }

  // Build query string
  static buildQueryString(params: Record<string, any>): string {
    return Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
  }

  // Get error message
  static getErrorMessage(error: any): string {
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.error) return error.error;
    return 'An unexpected error occurred';
  }

  // Format bytes
  static formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  }

  // Generate gradient colors
  static generateGradientColors(color: string, steps: number): string[] {
    const colors: string[] = [];
    
    for (let i = 0; i < steps; i++) {
      const opacity = 1 - (i / steps) * 0.8;
      colors.push(`${color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`);
    }
    
    return colors;
  }

  // Check if object is empty
  static isEmpty(obj: object): boolean {
    return Object.keys(obj).length === 0;
  }

  // Wait for condition
  static async waitFor(
    condition: () => boolean,
    timeout: number = 5000,
    interval: number = 100
  ): Promise<boolean> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      if (condition()) return true;
      await this.sleep(interval);
    }
    
    return false;
  }

  // Measure execution time
  static async measureTime<T>(fn: () => Promise<T>): Promise<{ result: T; duration: number }> {
    const start = Date.now();
    const result = await fn();
    const duration = Date.now() - start;
    
    return { result, duration };
  }

  // Rate limiter
  static rateLimit<T extends (...args: any[]) => any>(
    fn: T,
    limit: number,
    windowMs: number
  ): T {
    const calls: number[] = [];
    
    return ((...args: Parameters<T>) => {
      const now = Date.now();
      const windowStart = now - windowMs;
      
      // Remove old calls
      while (calls.length && calls[0] < windowStart) {
        calls.shift();
      }
      
      if (calls.length >= limit) {
        throw new Error('Rate limit exceeded');
      }
      
      calls.push(now);
      return fn(...args);
    }) as T;
  }
}