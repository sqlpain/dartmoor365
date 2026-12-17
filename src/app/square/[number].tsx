import { Stack, router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Image, Linking, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { useSession } from '@/lib/session';
import { supabase, type Photo, type Square, type Walk } from '@/lib/supabase';

type ShownPhoto = Photo & { url?: string | null };

export default function SquareScreen() {
  const n = Number(useLocalSearchParams<{ number: string }>().number);
  const { session } = useSession();
  const [square, setSquare] = useState<Square | null>(null);
  const [visited, setVisited] = useState(false);
  const [photos, setPhotos] = useState<ShownPhoto[]>([]);
  const [walks, setWalks] = useState<Walk[]>([]);
  const [makePublic, setMakePublic] = useState(true);

  const load = useCallback(async () => {
    const sq = await supabase.from('squares').select('*').eq('number', n).single();
    setSquare(sq.data as Square);
    if (session) {
      const v = await supabase.from('visits').select('square_number').eq('square_number', n);
      setVisited((v.data?.length ?? 0) > 0);
    } else setVisited(false);
    const w = await supabase.from('walk_squares').select('walks(*)').eq('square_number', n);
    setWalks(((w.data ?? []) as unknown as { walks: Walk | null }[]).flatMap((r) => (r.walks ? [r.walks] : [])));
    // RLS returns public photos plus the signed-in user's own private ones.
    const p = await supabase.from('photos').select('*').eq('square_number', n).order('created_at', { ascending: false });
    const rows = (p.data as Photo[]) ?? [];
    const signed = rows.length
      ? await supabase.storage.from('photos').createSignedUrls(rows.map((r) => r.storage_path), 3600)
      : { data: [] as { path: string | null; signedUrl: string }[] };
    const urls = new Map((signed.data ?? []).map((u) => [u.path, u.signedUrl]));
    setPhotos(rows.map((r) => ({ ...r, url: urls.get(r.storage_path) })));
  }, [n, session]);
  useEffect(() => { load(); }, [load]);

  async function toggleVisit() {
    if (!session) return router.push('/login');
    const { error } = visited
      ? await supabase.from('visits').delete().eq('square_number', n)
      : await supabase.from('visits').insert({ user_id: session.user.id, square_number: n });
    if (error) Alert.alert('Error', error.message); else setVisited(!visited);
  }

  async function upload() {
    if (!session) return router.push('/login');
    const pick = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (pick.canceled) return;
    const blob = await (await fetch(pick.assets[0].uri)).blob();
    const path = `${session.user.id}/${n}-${Date.now()}.jpg`;
    const up = await supabase.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' });
    if (up.error) return Alert.alert('Upload failed', up.error.message);
    const ins = await supabase.from('photos').insert({
      user_id: session.user.id, square_number: n, storage_path: path, is_public: makePublic,
    });
    if (ins.error) Alert.alert('Error', ins.error.message); else load();
  }

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Stack.Screen options={{ title: square?.name ?? `Square ${n}` }} />
      {square?.title ? <Text style={s.title}>{square.title}</Text> : null}
      <Text style={s.sum}>{square?.summary || 'Summary coming soon.'}</Text>
      {square?.summary && square.summary_status !== 'reviewed' ? (
        <Text style={s.tag}>
          Draft summary{square.confidence === 'guess' ? ' (little is known about this site)' : ''}: not yet checked.
        </Text>
      ) : null}
      {walks.length ? (
        <View style={s.walks}>
          <Text style={s.title}>Suggested walks</Text>
          {walks.map((w) => (
            <View key={w.id} style={s.walk}>
              <Text style={s.walkName}>{w.name}</Text>
              <Text style={s.tag}>
                {[w.distance_km ? `${w.distance_km} km` : null, w.difficulty, w.start_name ? `start: ${w.start_name}${w.start_ref ? ` (${w.start_ref})` : ''}` : null].filter(Boolean).join(' · ')}
              </Text>
              <Text style={s.sum}>{w.summary}</Text>
              <Text style={s.link} onPress={() => Linking.openURL(w.source_url)}>Source: {w.source}</Text>
            </View>
          ))}
          <Text style={s.tag}>Routes are suggestions from published sources; which squares each walk crosses is inferred. Check the route and access before you go.</Text>
        </View>
      ) : null}
      <Button title={visited ? '✓ Visited (tap to undo)' : 'Mark as visited'} onPress={toggleVisit} />
      <View style={s.row}>
        <Text>Make new photo public</Text>
        <Switch value={makePublic} onValueChange={setMakePublic} />
      </View>
      <Button title="Upload a photo" onPress={upload} />
      <View style={s.grid}>
        {photos.map((p) => (
          <View key={p.id}>
            {p.url ? <Image source={{ uri: p.url }} style={s.img} /> : null}
            <Text style={s.tag}>{p.is_public ? 'Public' : 'Private'}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: { padding: 16, gap: 12, maxWidth: 700, width: '100%', alignSelf: 'center' },
  title: { fontSize: 20, fontWeight: '600' },
  sum: { fontSize: 16, lineHeight: 22 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  img: { width: 150, height: 150, borderRadius: 6 },
  walks: { gap: 8 },
  walk: { gap: 4, paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#ccc' },
  walkName: { fontSize: 16, fontWeight: '600' },
  link: { fontSize: 13, color: '#1a5fb4', textDecorationLine: 'underline' },
  tag: { fontSize: 11, color: '#666' },
});
