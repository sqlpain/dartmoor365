import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Image, Linking, Platform, ScrollView, StyleSheet, Switch, Text, useWindowDimensions, View } from 'react-native';

import { Gallery } from '@/components/gallery';
import { MiniMap } from '@/components/mini-map';
import { Button, Eyebrow, Rule } from '@/components/ui';
import { directionsUrl, formatDistance, nearestFacilities, openUrl, poisInBounds, torsNear, w3wUrl, type Facility, type Kind } from '@/lib/nearby';
import directionsData from '@/lib/directions.json';
import { resizeForUpload } from '@/lib/images';
import { useEntitlement } from '@/lib/entitlement';
import { offlineSquare, offlineWalks } from '@/lib/offline';
import { useSession } from '@/lib/session';
import { POI_STYLE } from '@/lib/poi-style';
import { contextBounds, pointInSquare, squareFeatures, squareGeo } from '@/lib/square-geo';
import { supabase, type Photo, type Square, type Walk } from '@/lib/supabase';
import { COLUMN, color, font, radius, space, type } from '@/theme';

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
const WIDE = 900;

const FALLBACK: Record<Kind, string> = { car_park: 'Car park', toilets: 'Public toilets', pub: 'Pub', cafe: 'Cafe' };

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.panel}>
      <Rule />
      <Text style={s.h2} accessibilityRole="header">{title}</Text>
      {children}
    </View>
  );
}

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
      <Text style={type.small}>{bits.join(', ')}</Text>
      <View style={s.linkRow}>
        <Text style={s.link} accessibilityRole="link" onPress={() => openUrl(directionsUrl(f))}>Directions</Text>
        {f.w3w ? <Text style={s.link} accessibilityRole="link" onPress={() => openUrl(w3wUrl(f.w3w!))}>///{f.w3w}</Text> : null}
      </View>
    </View>
  );
}

type Directions = {
  in_square: boolean; from: string; drive_miles: number; drive_minutes: number; steps: string[];
  park: { name: string | null; lat: number; lng: number };
  walk: { compass: string; straight_miles: number } | null; flags: string[];
};
const DIRECTIONS = directionsData as unknown as Record<string, Directions>;

function HowToGetHere({ square, inSquare }: { square: Square; inSquare: boolean }) {
  const here = { lat: square.lat, lng: square.lng };
  const d = DIRECTIONS[square.label];
  // The first car park is the one the directions lead to; show the others as alternatives.
  const parks = nearestFacilities(here, 'car_park', 4).filter((f) => !d || f.lat !== d.park.lat || f.lng !== d.park.lng).slice(0, 3);
  return (
    <Panel title="How to get here">
      {d ? (
        <>
          {d.in_square ? null : (
            <Text style={type.body}>
              {`There is no mapped car park inside this square. Drive to the nearest one, then walk roughly ${d.walk?.compass} for about ${d.walk?.straight_miles} miles in a straight line.`}
            </Text>
          )}
          <Text style={s.h3}>By road, about {d.drive_miles} miles ({d.drive_minutes} min) from the main road</Text>
          <Text style={type.body}>{d.steps.join(' ')}</Text>
          <View style={s.linkRow}>
            <Text style={s.link} accessibilityRole="link" onPress={() => openUrl(directionsUrl(d.park))}>Open in maps</Text>
          </View>
          {d.flags.length ? <Text style={type.small}>Check the route before you go: {d.flags.join('; ')}.</Text> : null}
          {parks.length ? <Text style={s.h3}>Other car parks nearby</Text> : null}
        </>
      ) : (
        <Text style={type.body}>
          {inSquare ? 'There is a car park inside this square.' : parks.length ? 'There is no mapped car park inside this square. These are the nearest options; the rest of the way is on foot.' : 'No mapped car parks nearby.'}
        </Text>
      )}
      {parks.map((f) => <Place key={f.osm_id} f={f} metres={f.metres} />)}
      <Text style={type.small}>Distances are straight-line from the centre of the square. Check access and any charges before you travel.</Text>
    </Panel>
  );
}

function Amenities({ square }: { square: Square }) {
  const here = { lat: square.lat, lng: square.lng };
  const groups: { kind: Kind; title: string; empty: string }[] = [
    { kind: 'toilets', title: 'Public toilets', empty: 'None mapped nearby.' },
    { kind: 'pub', title: 'Pubs', empty: 'None mapped nearby.' },
    { kind: 'cafe', title: 'Cafes', empty: 'None mapped nearby.' },
  ];
  return (
    <Panel title="Local amenities">
      {groups.map(({ kind, title, empty }) => {
        const list = nearestFacilities(here, kind, 2);
        return (
          <View key={kind} style={s.group}>
            <Text style={s.h3}>{title}</Text>
            {list.length ? list.map((f) => <Place key={f.osm_id} f={f} metres={f.metres} />) : <Text style={type.small}>{empty}</Text>}
          </View>
        );
      })}
      <Text style={type.small}>Facility data © OpenStreetMap contributors.</Text>
    </Panel>
  );
}

function LookOutFor({ square }: { square: Square }) {
  const named = squareFeatures(square.label);
  const tors = torsNear({ lat: square.lat, lng: square.lng });
  const items = [...named, ...tors.map((t) => t.name).filter((n) => !named.some((x) => x.toLowerCase().includes(n.toLowerCase())))];
  if (!items.length) return null;
  return (
    <Panel title="Things to look out for">
      <View style={s.chips}>
        {items.map((x) => <Text key={x} style={s.chip}>{x}</Text>)}
      </View>
      {tors.length ? <Text style={type.small}>Tors listed are within about a mile of the centre of the square.</Text> : null}
    </Panel>
  );
}

type ShownPhoto = Photo & { url?: string | null; author?: string | null };

export default function SquareScreen() {
  const n = Number(useLocalSearchParams<{ number: string }>().number);
  const { session } = useSession();
  const { explorer } = useEntitlement();
  const [square, setSquare] = useState<Square | null>(null);
  const [visited, setVisited] = useState(false);
  const [photos, setPhotos] = useState<ShownPhoto[]>([]);
  const [walks, setWalks] = useState<Walk[]>([]);
  const [makePublic, setMakePublic] = useState(true);

  const load = useCallback(async () => {
    const sq = await supabase.from('squares').select('*').eq('number', n).single();
    if (sq.error && explorer) {
      // Explorer: no signal, so show the copy saved on the device.
      setSquare(await offlineSquare(n)); setWalks(((await offlineWalks(n)) ?? []) as Walk[]); return;
    }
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
  }, [n, session, explorer]);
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

  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  const geo = useMemo(() => squareGeo(square?.label), [square?.label]);
  const parks = useMemo(() => (square ? nearestFacilities({ lat: square.lat, lng: square.lng }, 'car_park', 4) : []), [square]);
  const inSquare = !!(geo && parks.some((p) => pointInSquare(geo, p)));
  const pois = useMemo(() => (geo ? poisInBounds(contextBounds(geo)) : []), [geo]);

  const story = (
    <>
      <Panel title="History and background">
        <Text style={s.sum}>{square?.summary || 'Summary coming soon.'}</Text>
        {square?.summary && square.summary_status !== 'reviewed' ? (
          <Text style={type.small}>
            Draft summary{square.confidence === 'guess' ? ', little is known about this site' : ''}. Not yet checked.
          </Text>
        ) : null}
      </Panel>
      {square ? <LookOutFor square={square} /> : null}
      {walks.length ? (
        <Panel title="Suggested walks">
          {walks.map((w) => (
            <View key={w.id} style={s.walk}>
              <Text style={s.walkName}>{w.name}</Text>
              <Text style={type.small}>
                {[w.distance_km ? `${w.distance_km} km` : null, w.difficulty, w.start_name ? `start: ${w.start_name}${w.start_ref ? ` (${w.start_ref})` : ''}` : null].filter(Boolean).join(', ')}
              </Text>
              <Text style={type.body}>{w.summary}</Text>
              <Text style={s.link} accessibilityRole="link" onPress={() => Linking.openURL(w.source_url)}>Source: {w.source}</Text>
            </View>
          ))}
          <Text style={type.small}>Routes are suggestions from published sources; which squares each walk crosses is inferred. Check the route and access before you go.</Text>
        </Panel>
      ) : <Panel title="Suggested walks"><Text style={type.body}>No suggested walk for this square yet.</Text></Panel>}
    </>
  );
  const practical = square ? (
    <>
      <HowToGetHere square={square} inSquare={inSquare} />
      <Amenities square={square} />
    </>
  ) : null;

  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.head}>
        <View style={{ flex: 1, flexBasis: 320, gap: space.sm }}>
          <Eyebrow>
            {square?.bonus ? 'Bonus square' : 'Square'} {square?.label ?? n}{square?.grid_ref ? `  ·  ${square.grid_ref}` : ''}
          </Eyebrow>
          <Text style={s.title} accessibilityRole="header">{square?.title ?? square?.name ?? ' '}</Text>
          {visited ? <Text style={s.badge}>Visited</Text> : null}
        </View>
        <Button title={visited ? 'Undo visited' : 'Mark as visited'} variant={visited ? 'secondary' : 'primary'} onPress={toggleVisit} />
      </View>

      <View style={[s.media, wide && s.mediaWide]}>
        <View style={[s.mediaItem, wide && { flex: 1 }]}>
      <Gallery
        items={photos.filter((p) => p.url && !p.hidden).map((p) => ({ id: p.id, url: p.url, caption: `${p.is_public ? 'Public' : 'Private'}${p.author && p.user_id !== session?.user.id ? `, by ${p.author}` : ''}` }))}
        onAdd={upload} emptyText="Tap to add the first one. Photos you upload appear here and can be swiped through."
      />
        </View>
        <View style={[s.mediaItem, wide && { flex: 1 }]}>
      <View style={s.map}>
        {MAPBOX_TOKEN && geo
          ? <MiniMap token={MAPBOX_TOKEN} geo={geo} pois={pois} />
          : <Text style={[type.small, { padding: space.lg }]}>The map needs a Mapbox token (EXPO_PUBLIC_MAPBOX_TOKEN).</Text>}
      </View>
      <View style={s.legend}>
        {Object.values(POI_STYLE).map((k) => (
          <View key={k.label} style={s.legendItem}>
            <View style={[s.dot, { backgroundColor: k.colour }]}><Text style={s.dotText}>{k.letter}</Text></View>
            <Text style={type.small}>{k.label}</Text>
          </View>
        ))}
      </View>
        </View>
      </View>

      <View style={[s.cols, wide && s.colsWide]}>
        <View style={[s.col, wide && { flex: 3 }]}>{story}</View>
        <View style={[s.col, s.side, wide && { flex: 2 }]}>{practical}</View>
      </View>

      <View style={s.photos}>
        <Text style={s.h2} accessibilityRole="header">Photos</Text>
        <View style={s.row}>
          <Text style={type.body}>Make new photos public</Text>
          <Switch value={makePublic} onValueChange={setMakePublic}
            trackColor={{ true: color.visited, false: color.line }} thumbColor={color.surface} {...({ activeThumbColor: color.surface } as object)} />
        </View>
        <Button title="Upload a photo" variant="secondary" onPress={upload} style={{ alignSelf: 'flex-start' }} />
        {photos.length === 0 ? <Text style={type.small}>No photos for this square yet. Be the first.</Text> : null}
        <View style={s.grid}>
          {photos.map((p) => (
            <View key={p.id} style={s.photo}>
              {p.url ? <Image source={{ uri: p.url }} style={s.img} /> : <View style={s.img} />}
              <Text style={type.small}>
                {p.hidden ? 'Hidden after reports' : p.is_public ? 'Public' : 'Private'}
                {p.author && p.user_id !== session?.user.id ? `, by ${p.author}` : ''}
              </Text>
              {p.user_id === session?.user.id
                ? <Button title="Delete" variant="danger" style={s.small} onPress={() => confirmRemove(p)} />
                : <Button title="Report" variant="quiet" style={s.small} onPress={() => report(p)} />}
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: { padding: space.lg, paddingTop: space.xl, gap: space.xl, maxWidth: COLUMN, width: '100%', alignSelf: 'center', paddingBottom: space.huge },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.lg, paddingBottom: space.lg, borderBottomWidth: 1, borderBottomColor: color.line },
  title: { fontFamily: font.displayLight, fontSize: 48, lineHeight: 54, letterSpacing: -1, color: color.ink },
  side: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: space.xl },
  badge: { alignSelf: 'flex-start', marginTop: space.sm, paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.sm, backgroundColor: color.visitedSoft, color: color.moss, fontFamily: font.bodyStrong, fontSize: 11, letterSpacing: 1.8, textTransform: 'uppercase', overflow: 'hidden' },
  media: { gap: space.lg },
  mediaWide: { flexDirection: 'row', alignItems: 'stretch' },
  mediaItem: { minWidth: 0 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, paddingTop: space.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  dot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  dotText: { color: color.onMoss, fontFamily: font.bodyStrong, fontSize: 10 },
  map: { height: 320, borderRadius: radius.md, overflow: 'hidden', backgroundColor: color.line, borderWidth: 1, borderColor: color.line },
  cols: { gap: space.xl },
  colsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  col: { gap: space.xl, minWidth: 0 },
  panel: { gap: space.md },
  h2: { fontFamily: font.displayLight, fontSize: 28, lineHeight: 34, letterSpacing: -0.4, color: color.ink },
  h3: { ...type.eyebrow, color: color.muted },
  group: { gap: space.sm },
  sum: { fontFamily: font.displayLight, fontSize: 21, lineHeight: 33, color: color.ink, maxWidth: 660 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { fontFamily: font.bodyMedium, fontSize: 13, color: color.ink, paddingHorizontal: space.md + 2, paddingVertical: space.sm - 1, borderRadius: radius.pill, borderWidth: 1, borderColor: '#BDB8A6' },
  place: { gap: 2, paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: color.line },
  placeName: { ...type.body, fontFamily: font.bodyMedium },
  linkRow: { flexDirection: 'row', gap: space.lg },
  link: { ...type.small, fontFamily: font.bodyMedium, color: color.moss, textDecorationLine: 'underline' },
  walk: { gap: space.xs, paddingBottom: space.lg, borderBottomWidth: 1, borderBottomColor: color.line },
  walkName: { fontFamily: font.display, fontSize: 22, color: color.ink },
  photos: { gap: space.md, paddingTop: space.xxl, borderTopWidth: 1, borderTopColor: color.line },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.sm },
  photo: { width: 168, gap: space.xs },
  img: { width: 168, height: 168, borderRadius: radius.md, backgroundColor: color.line },
  small: { minHeight: 36, paddingHorizontal: space.md },
});
