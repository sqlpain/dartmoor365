import { Link, router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import SquareMap from '@/components/SquareMap';
import { useSession } from '@/lib/session';
import { supabase, type Square } from '@/lib/supabase';

const CELL = 34;
const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? '';

// Mapbox tile map with square outlines when EXPO_PUBLIC_MAPBOX_TOKEN is set; otherwise the schematic grid.
export default function Home() {
  const { session } = useSession();
  const [squares, setSquares] = useState<Square[]>([]);
  const [visited, setVisited] = useState<Set<number>>(new Set());
  const [showGrid, setShowGrid] = useState(!MAPBOX_TOKEN);
  const byLabel = useMemo(() => new Map(squares.map((q) => [q.label, q.number])), [squares]);
  const visitedLabels = useMemo(() => squares.filter((q) => q.label && visited.has(q.number)).map((q) => q.label as string), [squares, visited]);
  const onSelect = useCallback((label: string) => { const n = byLabel.get(label); if (n) router.push(`/square/${n}`); }, [byLabel]);

  const load = useCallback(async () => {
    const { data } = await supabase.from('squares').select('*').order('number');
    setSquares((data as Square[]) ?? []);
    if (session) {
      const v = await supabase.from('visits').select('square_number');
      setVisited(new Set((v.data ?? []).map((r) => r.square_number)));
    } else setVisited(new Set());
  }, [session]);
  useEffect(() => { load(); }, [load]);

  const maxCol = Math.max(0, ...squares.map((q) => q.col));
  const maxRow = Math.max(0, ...squares.map((q) => q.row));

  return (
    <View style={{ flex: 1 }}>
      <View style={s.bar}>
        <Text style={s.count}>{session ? `${visited.size} / ${squares.length || 365} visited` : 'Browse the squares'}</Text>
        {MAPBOX_TOKEN ? <Button title={showGrid ? 'Map' : 'Grid'} onPress={() => setShowGrid(!showGrid)} /> : null}
        {session
          ? <Button title="Sign out" onPress={() => supabase.auth.signOut()} />
          : <Link href="/login" asChild><Button title="Sign in" /></Link>}
      </View>
      {!showGrid && MAPBOX_TOKEN ? (
        <View style={{ flex: 1 }}>
          <SquareMap token={MAPBOX_TOKEN} visited={visitedLabels} onSelect={onSelect} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={s.page}>
          <ScrollView horizontal>
            <View style={{ width: (maxCol + 1) * CELL, height: (maxRow + 1) * CELL }}>
              {squares.map((q) => (
                <Pressable key={q.number} onPress={() => router.push(`/square/${q.number}`)}
                  style={[s.cell, { left: q.col * CELL, top: q.row * CELL }, q.bonus && s.bonus, visited.has(q.number) && s.done]}>
                  <Text style={s.n}>{q.label ?? q.number}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </ScrollView>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  page: { padding: 12, gap: 12 },
  bar: { padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  count: { fontSize: 16, fontWeight: '600' },
  cell: { position: 'absolute', width: CELL - 2, height: CELL - 2, backgroundColor: '#dfe8d6', alignItems: 'center', justifyContent: 'center', borderRadius: 3 },
  bonus: { backgroundColor: '#f0e2b8' },
  done: { backgroundColor: '#4c9a3f' },
  n: { fontSize: 9 },
});
