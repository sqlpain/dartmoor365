import { useRef, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { color, font, radius, space, type } from '@/theme';

const HEIGHT = 320; // matches the map beside it
export type GalleryItem = { id: string; url?: string | null; caption?: string };

// Swipeable (touch) or arrow-driven (web) strip of a square's photos, one per page.
export function Gallery({ items, onAdd, emptyText }: { items: GalleryItem[]; onAdd: () => void; emptyText: string }) {
  const [w, setW] = useState(0);
  const [i, setI] = useState(0);
  const list = useRef<FlatList<GalleryItem>>(null);
  const go = (n: number) => { if (n >= 0 && n < items.length) { list.current?.scrollToIndex({ index: n, animated: true }); setI(n); } };
  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => w && setI(Math.round(e.nativeEvent.contentOffset.x / w));

  if (!items.length) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel="Add the first photo of this square" onPress={onAdd} style={g.empty}>
        <Text style={g.emptyTitle}>No photos yet</Text>
        <Text style={[type.small, { textAlign: 'center', maxWidth: 360 }]}>{emptyText}</Text>
      </Pressable>
    );
  }
  return (
    <View style={g.wrap} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 ? (
        <FlatList
          ref={list} data={items} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          keyExtractor={(x) => x.id} onMomentumScrollEnd={onEnd} getItemLayout={(_, k) => ({ length: w, offset: w * k, index: k })}
          renderItem={({ item }) => (
            <View style={{ width: w, height: HEIGHT }}>
              {item.url ? <Image source={{ uri: item.url }} style={g.img} resizeMode="cover" accessibilityLabel={item.caption ?? 'Photo of this square'} /> : <View style={g.img} />}
              {item.caption ? <Text style={g.caption}>{item.caption}</Text> : null}
            </View>
          )}
        />
      ) : null}
      {items.length > 1 ? (
        <>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous photo" onPress={() => go(i - 1)} disabled={i === 0} style={[g.arrow, { left: space.md }, i === 0 && { opacity: 0.35 }]}><Text style={g.arrowText}>‹</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next photo" onPress={() => go(i + 1)} disabled={i === items.length - 1} style={[g.arrow, { right: space.md }, i === items.length - 1 && { opacity: 0.35 }]}><Text style={g.arrowText}>›</Text></Pressable>
          <Text style={g.count}>{i + 1} / {items.length}</Text>
        </>
      ) : null}
    </View>
  );
}

const g = StyleSheet.create({
  wrap: { height: HEIGHT, borderRadius: radius.md, overflow: 'hidden', backgroundColor: color.line },
  img: { width: '100%', height: '100%', backgroundColor: color.line },
  caption: { position: 'absolute', left: 0, bottom: 0, right: 0, paddingHorizontal: space.md, paddingVertical: space.sm, backgroundColor: 'rgba(15,25,18,0.62)', color: color.onMoss, fontFamily: font.body, fontSize: 13 },
  arrow: { position: 'absolute', top: '50%', marginTop: -22, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(15,25,18,0.55)' },
  arrowText: { color: color.onMoss, fontSize: 28, lineHeight: 30 },
  count: { position: 'absolute', top: space.md, right: space.md, paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: 'rgba(15,25,18,0.62)', color: color.onMoss, fontFamily: font.bodyMedium, fontSize: 12, overflow: 'hidden' },
  empty: { height: HEIGHT, borderRadius: radius.md, borderWidth: 1, borderStyle: 'solid', borderColor: color.line, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', gap: space.xs, padding: space.lg },
  emptyTitle: { fontFamily: font.displayLight, fontSize: 24, color: color.ink },
});
