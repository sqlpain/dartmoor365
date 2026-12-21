import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ImageBackground, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Credit } from '@/components/credit';
import { Button, Eyebrow, Field, Rule, Scrim } from '@/components/ui';
import { PHOTOS } from '@/data/photos';
import { supabase } from '@/lib/supabase';
import { color, font, space, type } from '@/theme';

const photo = PHOTOS.ian_tor_hawthorn;

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const { width } = useWindowDimensions();
  const wide = width >= 860;

  async function go(kind: 'in' | 'up') {
    setBusy(true);
    const creds = { email: email.trim(), password };
    const { error, data } = kind === 'in'
      ? await supabase.auth.signInWithPassword(creds)
      : await supabase.auth.signUp(creds);
    setBusy(false);
    if (error) return Alert.alert('Error', error.message);
    if (kind === 'up' && !data.session) return Alert.alert('Check your email to confirm your account.');
    router.back();
  }

  return (
    <View style={[s.root, wide && { flexDirection: 'row' }]}>
      {wide ? (
        <ImageBackground source={{ uri: photo.url }} style={s.photo} accessibilityLabel={photo.caption}>
          <Scrim />
          <View style={s.photoText}>
            <Text style={s.quote}>Every square has{'\n'}something worth finding.</Text>
            <Credit photo={photo} onDark />
          </View>
        </ImageBackground>
      ) : null}
      <View style={s.side}>
        <View style={s.wrap}>
          <Rule />
          <Eyebrow>Your Dartmoor</Eyebrow>
          <Text style={s.title} accessibilityRole="header">Keep your own record</Text>
          <Text style={[type.body, { color: color.muted }]}>Tick off the squares you have visited and keep your photos, private or public.</Text>
          <View style={s.form}>
            <Field label="Email" autoCapitalize="none" autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} />
            <Field label="Password" secureTextEntry autoComplete="current-password" value={password} onChangeText={setPassword} onSubmitEditing={() => go('in')} />
          </View>
          <Button title="Sign in" onPress={() => go('in')} busy={busy} />
          <Button title="Create account" variant="secondary" onPress={() => go('up')} disabled={busy} />
        </View>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.paper },
  photo: { flex: 1, backgroundColor: color.night, justifyContent: 'flex-end' },
  photoText: { padding: space.xxl, gap: space.md },
  quote: { fontFamily: font.displayLight, fontSize: 44, lineHeight: 50, color: color.onMoss, letterSpacing: -0.8 },
  side: { flex: 1, justifyContent: 'center', padding: space.xl },
  wrap: { gap: space.lg, maxWidth: 420, width: '100%', alignSelf: 'center' },
  title: { fontFamily: font.displayLight, fontSize: 38, lineHeight: 44, letterSpacing: -0.6, color: color.ink },
  form: { gap: space.lg, marginVertical: space.sm },
});
