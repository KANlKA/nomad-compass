import { Stack } from 'expo-router';

export default function ModalsLayout() {
  return (
    <Stack
      screenOptions={{
        presentation: 'modal',
        headerShown: true,
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="create-activity"
        options={{ title: 'Create Activity' }}
      />
      <Stack.Screen
        name="create-request"
        options={{ title: 'Request Help' }}
      />
      <Stack.Screen name="chat" options={{ title: 'Chat' }} />
      <Stack.Screen name="user-profile" options={{ title: 'Profile' }} />
      <Stack.Screen name="subscription" options={{ title: 'Go Premium' }} />
    </Stack>
  );
}