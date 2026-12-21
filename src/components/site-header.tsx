import { Link, router, usePathname } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSession } from '@/lib/session';
import { COLUMN, color, font, space } from '@/theme';

// One slim bar for every screen. On the landing page it floats over the photograph.
export function SiteHeader() {
  const path = usePathname();
  const { session } = useSession();
  const { top } = useSafeAreaInsets();
  const overlay = path === '/';
  const ink = overlay ? color.onMoss : color.ink;
  const nav = (label: string, href: '/map' | '/profile' | '/login', current: boolean) => (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" style={s.navItem}>
        <Text style={[s.nav, { color: ink }, current && { borderBottomColor: color.gorse }]}>{label}</Text>
      </Pressable>
    </Link>
  );
  return (
    <View style={[
      s.bar, { paddingTop: top + (Platform.OS === 'web' ? 0 : space.sm) },
      overlay ? s.overlay : { backgroundColor: color.paper, borderBottomWidth: 1, borderBottomColor: color.line },
    ]}>
      <View style={s.inner}>
        <Pressable accessibilityRole="link" accessibilityLabel="Dartmoor 365 home" onPress={() => router.navigate('/')}>
          <Text style={[s.mark, { color: ink }]}>DARTMOOR <Text style={{ color: color.gorse }}>365</Text></Text>
        </Pressable>
        <View style={s.links}>
          {nav('Map', '/map', path === '/map')}
          {session ? nav('Profile', '/profile', path === '/profile') : nav('Sign in', '/login', path === '/login')}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { zIndex: 10 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  inner: { width: '100%', maxWidth: COLUMN, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg, minHeight: 64 },
  mark: { fontFamily: font.display, fontSize: 17, letterSpacing: 3.4 },
  links: { flexDirection: 'row', gap: space.sm },
  navItem: { paddingHorizontal: space.sm, paddingVertical: space.md },
  nav: { fontFamily: font.bodyMedium, fontSize: 12, letterSpacing: 1.8, textTransform: 'uppercase', paddingBottom: 3, borderBottomWidth: 1, borderBottomColor: 'transparent' },
});
