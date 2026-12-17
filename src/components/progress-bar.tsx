import { StyleSheet, Text, View } from 'react-native';

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <View style={{ gap: 4 }}>
      <Text style={s.t}>{done} / {total} visited ({pct}%)</Text>
      <View style={s.track}><View style={[s.fill, { width: `${pct}%` }]} /></View>
    </View>
  );
}
const s = StyleSheet.create({
  t: { fontSize: 16, fontWeight: '600' },
  track: { height: 10, backgroundColor: '#dfe8d6', borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, backgroundColor: '#4c9a3f' },
});
