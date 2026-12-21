import { Fraunces_300Light, Fraunces_300Light_Italic, Fraunces_400Regular } from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { View } from 'react-native';

import { SiteHeader } from '@/components/site-header';
import { EntitlementProvider } from '@/lib/entitlement';
import { SessionProvider } from '@/lib/session';
import { color } from '@/theme';

export default function RootLayout() {
  const [loaded] = useFonts({ Fraunces_300Light, Fraunces_300Light_Italic, Fraunces_400Regular, Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  if (!loaded) return null;
  return (
    <SessionProvider>
      <EntitlementProvider>
      <View style={{ flex: 1, backgroundColor: color.paper }}>
        <SiteHeader />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.paper } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="map" />
          <Stack.Screen name="square/[number]" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="explorer" />
          <Stack.Screen name="login" />
        </Stack>
      </View>
      </EntitlementProvider>
    </SessionProvider>
  );
}
