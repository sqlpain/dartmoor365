import { Stack, router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Image, Linking, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { directionsUrl, formatDistance, nearestFacilities, openUrl, torsNear, w3wUrl, type Facility, type Kind } from '@/lib/nearby';
import { useSession } from '@/lib/session';
import { resizeForUpload } from '@/lib/images';
import { supabase, type Photo, type Square, type Walk } from '@/lib/supabase';

const SECTIONS: { kind: Kind; title: string; empty: string }[] = [
  { kind: 'car_park', title: 'Nearest car parks', empty: 'No mapped car parks.' },
  { kind: 'toilets', title: 'Nearest public toilets', empty: 'No mapped toilets.' },
  { kind: 'pub', title: 'Nearest pubs', empty: 'No mapped pubs.' },
  { kind: 'cafe', title: 'Nearest cafes', empty: 'No mapped cafes.' },
];
const FALLBACK: Record<Kind, string> = { car_park: 'Car park', toilets: 'Public toilets', pub: 'Pub', cafe: 'Cafe' };

function Place({ f, metres }: { f: Facility; metres: number }) {
  const bits = [
    formatDistance(metres) + ' away (straight line)',
    f.fee === 'yes' ? 'pay' : f.fee === 'no' ? 'free' : null,
    f.capacity ? `${f.capacity} spaces` : null,
    f.opening_hours,
  ].filter(Boolean);
  return (
    <View style={s.place}>
      <Text style={s.placeName}>{f.name ?? FALLBACK[f.kind]}</Text>
      <Text style={s.tag}>{bits.join(' · ')}</Text>
      <View style={s.linkRow}>
        <Text style={s.link} onPress={() => openUrl(directionsUrl(f))}>Directions</Text>
        {f.w3w ? <Text style={s.link} onPress={() => openUrl(w3wUrl(f.w3w!))}>///{f.w3w}</Text> : null}
      </View>
    </View>
  );
}

function Nearby({ lat, lng }: { lat: number; lng: number }) {
  const here = { lat, lng };
  const tors = torsNear(here);
  return (
    <View style={s.nearby}>
      {SECTIONS.map(({ kind, title, empty }) => {
        const list = nearestFacilities(here, kind);
        return (
          <View key={kind} style={s.section}>
            <Text style={s.h2}>{title}</Text>
            {list.length ? list.map((f) => <Place key={f.osm_id} f={f} metres={f.metres} />) : <Text style={s.tag}>{empty}</Text>}
          </View>
        );
      })}
      {tors.length ? (
        <View style={s.section}>
          <Text style={s.h2}>Tors in or near this square</Text>
          {tors.map((t) => (
            <View key={t.grid_ref} style={s.place}>
              <Text style={s.placeName}>{t.name}</Text>
              <Text style={s.tag}>{t.grid_ref}</Text>
              {t.w3w ? <Text style={s.link} onPress={() => openUrl(w3wUrl(t.w3w!))}>///{t.w3w}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
      <Text style={s.tag}>Facility data © OpenStreetMap contributors. Distances are straight-line from the centre of the square; check access and opening times before you travel.</Text>
    </View>
  );
}

type ShownPhoto = Photo & { url?: string | null; author?: string | null };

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
    const ids = [...new Set(rows.map((r) => r.user_id))];
    const pr = ids.length ? await supabase.from('profiles').select('id, display_name').in('id', ids) : { data: [] };
    const names = new Map((pr.data ?? []).map((x) => [x.id, x.display_name]));
    setPhotos(rows.map((r) => ({ ...r, url: urls.get(r.storage_path), author: names.get(r.user_id) })));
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
    const pick = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
    if (pick.canceled) return;
    const a = pick.assets[0];
    // Resize on the device first: long edge 1600px, JPEG 80%.
    const img = await resizeForUpload(a.uri, a.width, a.height);
    const blob = await (await fetch(img.uri)).blob();
    const path = `${session.user.id}/${n}-${Date.now()}.jpg`;
    const up = await supabase.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' });
    if (up.error) return Alert.alert('Upload failed', up.error.message);
    const ins = await supabase.from('photos').insert({
      user_id: session.user.id, square_number: n, storage_path: path, is_public: makePublic,
    });
    if (ins.error) Alert.alert('Error', ins.error.message); else load();
  }

  async function removePhoto(p: ShownPhoto) {
    const { error } = await supabase.from('photos').delete().eq('id', p.id);
    if (error) return Alert.alert('Error', error.message);
    await supabase.storage.from('photos').remove([p.storage_path]);
    load();
  }
  function confirmRemove(p: ShownPhoto) {
    if (Platform.OS === 'web') { if (window.confirm('Delete this photo?')) removePhoto(p); return; }
    Alert.alert('Delete this photo?', undefined, [
      { text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => removePhoto(p) }]);
  }
  async function report(p: ShownPhoto) {
    if (!session) return router.push('/login');
    const { error } = await supabase.from('photo_reports').insert({ photo_id: p.id, reporter_id: session.user.id });
    Alert.alert(error ? (error.code === '23505' ? 'You already reported this photo' : 'Error') : 'Thanks, reported',
      error && error.code !== '23505' ? error.message : undefined);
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
      {square ? <Nearby lat={square.lat} lng={square.lng} /> : null}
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
            <Text style={s.tag}>
              {p.hidden ? 'Hidden after reports' : p.is_public ? 'Public' : 'Private'}
              {p.author && p.user_id !== session?.user.id ? ` · ${p.author}` : ''}
            </Text>
            {p.user_id === session?.user.id
              ? <Button title="Delete" color="#b00020" onPress={() => confirmRemove(p)} />
              : <Button title="Report" color="#888" onPress={() => report(p)} />}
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
  nearby: { gap: 12 },
  section: { gap: 6 },
  h2: { fontSize: 16, fontWeight: '600' },
  place: { gap: 2 },
  placeName: { fontSize: 15 },
  linkRow: { flexDirection: 'row', gap: 16 },
  walks: { gap: 8 },
  walk: { gap: 4, paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#ccc' },
  walkName: { fontSize: 16, fontWeight: '600' },
  link: { fontSize: 13, color: '#1a5fb4', textDecorationLine: 'underline' },
  tag: { fontSize: 11, color: '#666' },
});
