import { supabase } from '../supabase';
import { storageService } from '../storage';

export interface SignUpData {
  email: string;
  password: string;
  displayName: string;
  phone?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  phone?: string;
  vanVerified: boolean;
  subscriptionTier: 'free' | 'road_warrior' | 'builder_pro';
  trustScore: number;
}

export class AuthAPI {
  async signUp(data: SignUpData): Promise<UserProfile> {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          display_name: data.displayName,
          phone: data.phone,
        },
      },
    });

    if (error) throw error;
    if (!authData.user) throw new Error('Sign up failed');

    // Create user profile
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email: data.email,
        phone: data.phone,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (profileError) throw profileError;

    // Create user profile details
    await supabase.from('profiles').insert({
      user_id: authData.user.id,
      display_name: data.displayName,
      created_at: new Date().toISOString(),
    });

    return this.mapUserProfile(profile);
  }

  async signIn(data: SignInData): Promise<UserProfile> {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) throw error;
    if (!authData.user) throw new Error('Sign in failed');

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (profileError) throw profileError;

    return this.mapUserProfile(profile);
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  async getCurrentUser(): Promise<UserProfile | null> {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error || !user) return null;

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError) throw profileError;

    return this.mapUserProfile(profile);
  }

  async resetPassword(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'nomadcompass://reset-password',
    });

    if (error) throw error;
  }

  async updatePassword(newPassword: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
  }

  async updateProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile> {
    const { data: profile, error } = await supabase
      .from('users')
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return this.mapUserProfile(profile);
  }

  async uploadAvatar(userId: string, uri: string): Promise<string> {
    const result = await storageService.uploadImage(uri, {
      bucket: 'avatars',
      path: `users/${userId}`,
      maxWidth: 500,
      maxHeight: 500,
      quality: 0.8,
    });

    // Update user profile with avatar URL
    await supabase
      .from('profiles')
      .update({ avatar_url: result.url })
      .eq('user_id', userId);

    return result.url;
  }

  async verifyPhone(userId: string, code: string): Promise<void> {
    // TODO: Implement phone verification
    await supabase
      .from('users')
      .update({
        phone_verified: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);
  }

  async verifyVan(
    userId: string,
    vanPhoto: string,
    documentPhoto?: string | null
  ): Promise<void> {
    // Upload van photo
    const vanPhotoResult = await storageService.uploadImage(vanPhoto, {
      bucket: 'van-verification',
      path: `users/${userId}`,
    });

    let documentUrl = null;
    if (documentPhoto) {
      const documentResult = await storageService.uploadImage(documentPhoto, {
        bucket: 'documents',
        path: `users/${userId}`,
      });
      documentUrl = documentResult.url;
    }

    // Update verification status
    await supabase
      .from('users')
      .update({
        van_verification_photo: vanPhotoResult.url,
        van_verification_document: documentUrl,
        van_verification_status: 'pending',
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);
  }

  private mapUserProfile(data: any): UserProfile {
    return {
      id: data.id,
      email: data.email,
      displayName: data.display_name,
      avatarUrl: data.avatar_url,
      phone: data.phone,
      vanVerified: data.van_verified,
      subscriptionTier: data.subscription_tier,
      trustScore: data.trust_score,
    };
  }
}

export const authAPI = new AuthAPI();