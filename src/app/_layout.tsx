import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';

import { SessionProvider } from '@/lib/session';
import { color, font } from '@/theme';

export default function RootLayout() {
  const [loaded] = useFonts({ Fraunces_600SemiBold, Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  if (!loaded) return null;
  return (
    <SessionProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: color.paper },
          headerShadowVisible: false,
          headerTintColor: color.moss,
          headerTitleStyle: { fontFamily: font.display, fontSize: 20, color: color.ink },
          contentStyle: { backgroundColor: color.paper },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Dartmoor 365" }} />
        <Stack.Screen name="map" options={{ title: "Map" }} />
        <Stack.Screen name="square/[number]" options={{ title: 'Square' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="login" options={{ title: 'Sign in', presentation: 'modal' }} />
      </Stack>
    </SessionProvider>
  );
}
