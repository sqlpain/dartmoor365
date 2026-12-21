import { router } from 'expo-router';
import { Alert } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, ProgressBar } from '@/components/ui';
import { useAutoTick } from '@/lib/auto-tick';
import { useEntitlement } from '@/lib/entitlement';
import { offlineSquares, saveOffline } from '@/lib/offline';
import { SquareMap } from '@/components/square-map';
import { useSession } from '@/lib/session';
import { supabase, type Square } from '@/lib/supabase';
import { color, font, space, type } from '@/theme';

const CELL = 36;
const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;

// First version: a schematic grid of the squares (no tile map yet).
export default function Home() {
  const { session } = useSession();
  const [squares, setSquares] = useState<Square[]>([]);
  const [visited, setVisited] = useState<Set<number>>(new Set());
  const { explorer } = useEntitlement();
  const [tracking, setTracking] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('squares').select('*').order('number');
    // Explorer: fall back to the copy saved on the device when there is no signal.
    setSquares(((error || !data) && explorer ? await offlineSquares() : (data as Square[])) ?? []);
    if (session) {
      const v = await supabase.from('visits').select('square_number');
      setVisited(new Set((v.data ?? []).map((r) => r.square_number)));
    } else setVisited(new Set());
  }, [session, explorer]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (explorer && squares.length) saveOffline().catch(() => {}); }, [explorer, squares.length]);

  useAutoTick(explorer && tracking && !!session, squares, visited, (q) =>
    Alert.alert(`You are in square ${q.label ?? q.number}`, `${q.title ?? q.name}\n\nMark it as visited?`, [
      { text: 'Not now', style: 'cancel' },
      { text: 'Mark visited', onPress: async () => {
        const { error } = await supabase.from('visits').insert({ user_id: session!.user.id, square_number: q.number });
        if (!error) setVisited((v) => new Set(v).add(q.number));
      } },
    ]));

  const labelToNumber = new Map(squares.map((q) => [q.label, q.number]));
  const visitedLabels = squares.filter((q) => visited.has(q.number)).map((q) => q.label!);
  const onSelect = useCallback(
    (label: string) => { const n = labelToNumber.get(label); if (n) router.push(`/square/${n}`); },
    [squares], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const maxCol = Math.max(0, ...squares.map((q) => q.col));
  const maxRow = Math.max(0, ...squares.map((q) => q.row));

  const bar = (
    <View style={s.bar}>
      <View style={{ flex: 1 }}>
        {session
          ? <ProgressBar done={visited.size} total={squares.length || 365} compact />
          : <Text style={type.label}>Select a square to read about it</Text>}
      </View>
      {session ? (
        <Button
          title={!explorer ? 'Auto tick-off ★' : tracking ? 'Auto tick-off: on' : 'Auto tick-off: off'}
          variant="quiet"
          accessibilityLabel="Auto tick-off from your GPS position, an Explorer feature"
          onPress={() => (explorer ? setTracking((t) => !t) : router.push('/explorer'))}
        />
      ) : null}
    </View>
  );

  if (MAPBOX_TOKEN) {
    return (
      <View style={{ flex: 1 }}>
        <View style={s.barWrap}>{bar}</View>
        <SquareMap token={MAPBOX_TOKEN} visitedLabels={visitedLabels} onSelect={onSelect} />
      </View>
    );
  }

  // Fallback without a Mapbox token: schematic grid.
  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.barWrap}>{bar}</View>
      <ScrollView horizontal contentContainerStyle={{ padding: space.lg }}>
        <View style={{ width: (maxCol + 1) * CELL, height: (maxRow + 1) * CELL }}>
          {squares.map((q) => (
            <Pressable key={q.number} accessibilityLabel={`Square ${q.label ?? q.number}`} onPress={() => router.push(`/square/${q.number}`)}
              style={[s.cell, { left: q.col * CELL, top: q.row * CELL }, q.bonus && s.bonus, visited.has(q.number) && s.done]}>
              <Text style={[s.n, visited.has(q.number) && { color: color.onMoss }]}>{q.label ?? q.number}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: { paddingBottom: space.xl },
  barWrap: { paddingHorizontal: space.lg, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.line, backgroundColor: color.surface },
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  cell: { position: 'absolute', width: CELL - 3, height: CELL - 3, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center', borderRadius: 4 },
  bonus: { backgroundColor: color.gorseSoft, borderColor: color.gorse },
  done: { backgroundColor: color.visited, borderColor: color.visited },
  n: { fontFamily: font.bodyMedium, fontSize: 10, color: color.ink },
});
