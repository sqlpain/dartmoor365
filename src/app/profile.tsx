import * as ImagePicker from 'expo-image-picker';
import { Stack, router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, ProgressBar } from '@/components/ui';
import { resizeForUpload } from '@/lib/images';
import { useSession } from '@/lib/session';
import { supabase, type Profile } from '@/lib/supabase';
import { color, font, radius, space, type } from '@/theme';

export default function ProfileScreen() {
  const { session, ready } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [visited, setVisited] = useState(0);
  const [total, setTotal] = useState(0);
  const [photoCount, setPhotoCount] = useState(0);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!session) return;
    const [p, v, sq, ph] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', session.user.id).single(),
      supabase.from('visits').select('*', { count: 'exact', head: true }),
      supabase.from('squares').select('*', { count: 'exact', head: true }),
      supabase.from('photos').select('*', { count: 'exact', head: true }).eq('user_id', session.user.id),
    ]);
    const pr = p.data as Profile | null;
    setProfile(pr); setName(pr?.display_name ?? '');
    setVisited(v.count ?? 0); setTotal(sq.count ?? 0); setPhotoCount(ph.count ?? 0);
  }, [session]);
  useEffect(() => { load(); }, [load]);

  if (ready && !session) { router.replace('/login'); return null; }

  const avatarUrl = profile?.avatar_path
    ? supabase.storage.from('avatars').getPublicUrl(profile.avatar_path).data.publicUrl : null;

  async function saveName() {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 40) return Alert.alert('Display name must be 1 to 40 characters');
    setBusy(true);
    const { error } = await supabase.from('profiles').update({ display_name: trimmed }).eq('id', session!.user.id);
    setBusy(false);
    if (error) Alert.alert('Error', error.message); else load();
  }

  async function changeAvatar() {
    const pick = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1] });
    if (pick.canceled) return;
    setBusy(true);
    try {
      const a = pick.assets[0];
      const img = await resizeForUpload(a.uri, a.width, a.height, 400, 0.8);
      const blob = await (await fetch(img.uri)).blob();
      const path = `${session!.user.id}/avatar-${Date.now()}.jpg`;
      const up = await supabase.storage.from('avatars').upload(path, blob, { contentType: 'image/jpeg' });
      if (up.error) throw up.error;
      const upd = await supabase.from('profiles').update({ avatar_path: path }).eq('id', session!.user.id);
      if (upd.error) throw upd.error;
      if (profile?.avatar_path) await supabase.storage.from('avatars').remove([profile.avatar_path]);
      load();
    } catch (e) {
      Alert.alert('Could not update picture', (e as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Stack.Screen options={{ title: 'Profile' }} />
      <View style={s.center}>
        {avatarUrl ? <Image source={{ uri: avatarUrl }} style={s.avatar} /> : <View style={[s.avatar, s.blank]}><Text style={s.initial}>{(name || '?')[0].toUpperCase()}</Text></View>}
        <Button title="Change picture" variant="quiet" onPress={changeAvatar} disabled={busy} />
      </View>
      <View style={s.panel}>
        <ProgressBar done={visited} total={total} />
        <Text style={type.small}>{photoCount} photo{photoCount === 1 ? '' : 's'} uploaded</Text>
      </View>
      <View style={{ gap: space.sm }}>
        <Text style={type.label}>Display name, shown next to your public photos</Text>
        <TextInput style={s.input} value={name} onChangeText={setName} maxLength={40} />
        <Button title="Save name" variant="secondary" onPress={saveName} disabled={busy || name.trim() === (profile?.display_name ?? '')} />
      </View>
      <Button title="Sign out" variant="danger" onPress={async () => { await supabase.auth.signOut(); router.replace('/'); }} />
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: { padding: space.lg, gap: space.xl, maxWidth: 500, width: '100%', alignSelf: 'center' },
  center: { alignItems: 'center', gap: space.xs },
  avatar: { width: 96, height: 96, borderRadius: 48 },
  blank: { backgroundColor: color.visitedSoft, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: font.display, fontSize: 40, color: color.moss },
  panel: { padding: space.lg, borderRadius: radius.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, gap: space.xs },
  input: { borderWidth: 1, borderColor: color.line, borderRadius: radius.md, paddingHorizontal: space.md, minHeight: 48, fontFamily: font.body, fontSize: 16, color: color.ink, backgroundColor: color.surface },
});
