import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Purchases from 'react-native-purchases';
import { useAuthStore } from '@/src/stores/authStore';
import { useLocationStore } from '@/src/stores/locationStore';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

// RevenueCat configuration
const REVENUECAT_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY || '';

export default function RootLayout() {
  const { session, initialize: initAuth } = useAuthStore();
  const { requestPermissions } = useLocationStore();

  useEffect(() => {
    async function setup() {
      try {
        // Initialize RevenueCat (only if key is set)
        if (REVENUECAT_API_KEY) {
          await Purchases.configure({ apiKey: REVENUECAT_API_KEY });
        }

        // Initialize auth
        await initAuth();

        // Request location permissions
        await requestPermissions();

        // Hide splash screen
        await SplashScreen.hideAsync();
      } catch (error) {
        console.error('Setup error:', error);
      }
    }

    setup();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        >
          {!session ? (
            // Auth flow
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          ) : (
            // Main app
            <>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="(modals)"
                options={{
                  presentation: 'modal',
                  headerShown: false,
                }}
              />
            </>
          )}
          <Stack.Screen name="+not-found" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}