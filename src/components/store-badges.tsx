import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { APP_STORE_URL, PLAY_STORE_URL } from '@/lib/app-links';
import { font, space } from '@/theme';

// Placeholder badges drawn in code. Before launch, replace with Apple's and Google's official
// badge artwork (their brand rules require it) and keep the links in src/lib/app-links.ts.
function Badge({ small, big, url, glyph }: { small: string; big: string; url: string | null; glyph: string }) {
  const live = !!url;
  return (
    <Pressable
      accessibilityRole={live ? 'link' : 'button'}
      accessibilityLabel={live ? `${small} ${big}` : `${big}: coming soon`}
      accessibilityState={{ disabled: !live }}
      onPress={() => url && Linking.openURL(url)}
      style={({ hovered, focused }: any) => [b.badge, !live && { opacity: 0.85 }, (hovered || focused) && live && b.hover]}
    >
      <Text style={b.glyph}>{glyph}</Text>
      <View>
        <Text style={b.small}>{live ? small : 'Coming soon on'}</Text>
        <Text style={b.big}>{big}</Text>
      </View>
    </Pressable>
  );
}

export function StoreBadges() {
  return (
    <View style={b.row}>
      <Badge small="Download on the" big="App Store" url={APP_STORE_URL} glyph="A" />
      <Badge small="Get it on" big="Google Play" url={PLAY_STORE_URL} glyph="▶" />
    </View>
  );
}

const b = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#000', borderRadius: 10, borderWidth: 1, borderColor: '#A6A6A6', paddingVertical: 8, paddingHorizontal: 16, minWidth: 168, minHeight: 52 },
  hover: { backgroundColor: '#1c1c1c' },
  glyph: { color: '#fff', fontSize: 26, width: 28, textAlign: 'center' },
  small: { color: '#fff', fontFamily: font.body, fontSize: 10, lineHeight: 12 },
  big: { color: '#fff', fontFamily: font.bodyStrong, fontSize: 19, lineHeight: 22, letterSpacing: -0.2 },
});
