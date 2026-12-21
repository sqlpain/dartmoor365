import AsyncStorage from '@react-native-async-storage/async-storage';

import { supabase, type Square } from './supabase';

// Explorer feature: square names, summaries and walks saved on the device for use without signal.
// (Map tiles are not saved yet; the square list and details are.)
const K = { squares: 'offline:squares', walks: 'offline:walks', at: 'offline:at' };

export async function saveOffline(): Promise<number> {
  const [sq, ws] = await Promise.all([
    supabase.from('squares').select('*').order('number'),
    supabase.from('walk_squares').select('square_number, walks(*)'),
  ]);
  if (sq.error || ws.error) throw new Error((sq.error ?? ws.error)!.message);
  await AsyncStorage.setMany({ [K.squares]: JSON.stringify(sq.data), [K.walks]: JSON.stringify(ws.data), [K.at]: new Date().toISOString() });
  return sq.data.length;
}
export async function offlineSavedAt(): Promise<string | null> { return AsyncStorage.getItem(K.at); }
export async function clearOffline() { await AsyncStorage.removeMany(Object.values(K)); }

export async function offlineSquares(): Promise<Square[] | null> {
  const s = await AsyncStorage.getItem(K.squares); return s ? JSON.parse(s) : null;
}
export async function offlineSquare(n: number): Promise<Square | null> {
  return (await offlineSquares())?.find((q) => q.number === n) ?? null;
}
export async function offlineWalks(n: number) {
  const s = await AsyncStorage.getItem(K.walks); if (!s) return null;
  return (JSON.parse(s) as { square_number: number; walks: unknown }[]).filter((r) => r.square_number === n).flatMap((r) => (r.walks ? [r.walks] : []));
}
