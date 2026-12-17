import { Stack } from 'expo-router';

import { SessionProvider } from '@/lib/session';

export default function RootLayout() {
  return (
    <SessionProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Dartmoor 365' }} />
        <Stack.Screen name="square/[number]" options={{ title: 'Square' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="login" options={{ title: 'Sign in', presentation: 'modal' }} />
      </Stack>
    </SessionProvider>
  );
}
