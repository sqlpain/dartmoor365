import { Link, router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Button, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ProgressBar } from '@/components/progress-bar';
import { SquareMap } from '@/components/square-map';
import { useSession } from '@/lib/session';
import { supabase, type Square } from '@/lib/supabase';

const CELL = 34;
const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;

// First version: a schematic grid of the squares (no tile map yet).
export default function Home() {
  const { session } = useSession();
  const [squares, setSquares] = useState<Square[]>([]);
  const [visited, setVisited] = useState<Set<number>>(new Set());

  const load = useCallback(async () => {
    const { data } = await supabase.from('squares').select('*').order('number');
    setSquares((data as Square[]) ?? []);
    if (session) {
      const v = await supabase.from('visits').select('square_number');
      setVisited(new Set((v.data ?? []).map((r) => r.square_number)));
    } else setVisited(new Set());
  }, [session]);
  useEffect(() => { load(); }, [load]);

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
        {session
          ? <View style={{ flex: 1, marginRight: 12 }}><ProgressBar done={visited.size} total={squares.length || 365} /></View>
          : <Text style={s.count}>Browse the squares</Text>}
        {session
          ? <Link href="/profile" asChild><Button title="Profile" /></Link>
          : <Link href="/login" asChild><Button title="Sign in" /></Link>}
      </View>
  );

  if (MAPBOX_TOKEN) {
    return (
      <View style={{ flex: 1 }}>
        <View style={{ padding: 12 }}>{bar}</View>
        <SquareMap token={MAPBOX_TOKEN} visitedLabels={visitedLabels} onSelect={onSelect} />
      </View>
    );
  }

  // Fallback without a Mapbox token: schematic grid.
  return (
    <ScrollView contentContainerStyle={s.page}>
      {bar}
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
  );
}
const s = StyleSheet.create({
  page: { padding: 12, gap: 12 },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  count: { fontSize: 16, fontWeight: '600' },
  cell: { position: 'absolute', width: CELL - 2, height: CELL - 2, backgroundColor: '#dfe8d6', alignItems: 'center', justifyContent: 'center', borderRadius: 3 },
  bonus: { backgroundColor: '#f0e2b8' },
  done: { backgroundColor: '#4c9a3f' },
  n: { fontSize: 9 },
});
