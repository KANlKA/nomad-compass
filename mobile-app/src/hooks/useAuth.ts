import { useState, useEffect } from 'react';
import { supabase } from '@/src/services/supabase';
import { useAuthStore } from '@/src/stores/authStore';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { session, setSession } = useAuthStore();

  useEffect(() => {
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        
        if (event === 'SIGNED_IN' && session) {
          await createUserProfile(session.user);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const createUserProfile = async (user: any) => {
    try {
      // Check if profile already exists
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('user_id', user.id)
        .single();

      if (!existingProfile) {
        // Create new profile
        await supabase.from('profiles').insert({
          user_id: user.id,
          display_name: user.user_metadata?.display_name || 'Van Lifer',
          email: user.email,
          created_at: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('Error creating user profile:', error);
    }
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (
    email: string,
    password: string,
    displayName: string,
    phone: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
            phone,
          },
        },
      });
      
      if (error) throw error;
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: Linking.createURL('/reset-password'),
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async (newPassword: string) => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: Linking.createURL('/'),
        },
      });
      
      if (error) throw error;
      
      if (data?.url) {
        await WebBrowser.openBrowserAsync(data.url);
      }
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const verifyPhone = async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Implement phone verification with Supabase
      // For now, simulate verification
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update user metadata to mark phone as verified
      const { error } = await supabase.auth.updateUser({
        data: { phone_verified: true }
      });
      
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const uploadVanVerification = async (vanPhoto: string, documentPhoto?: string | null) => {
    setLoading(true);
    setError(null);
    try {
      // Upload van photo to storage
      const vanPhotoUrl = await uploadImage(vanPhoto, 'van-verification');
      
      let documentUrl = null;
      if (documentPhoto) {
        documentUrl = await uploadImage(documentPhoto, 'documents');
      }

      // Call edge function to verify van
      const { data, error } = await supabase.functions.invoke('verify-van', {
        body: {
          userId: session?.user?.id,
          photoUrl: vanPhotoUrl,
          documentUrl,
        },
      });

      if (error) throw error;
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async (uri: string, bucket: string): Promise<string> => {
    const response = await fetch(uri);
    const blob = await response.blob();
    
    const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
    const filePath = `${session?.user?.id}/${filename}`;
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, blob);
      
    if (error) throw error;
    
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);
      
    return publicUrl;
  };

  return {
    session,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    signInWithGoogle,
    verifyPhone,
    uploadVanVerification,
  };
};