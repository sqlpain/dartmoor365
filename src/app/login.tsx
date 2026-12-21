import { router } from 'expo-router';
import { useState } from 'react';
import { ImageBackground, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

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

  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  async function go(kind: 'in' | 'up') {
    setMsg(null);
    setNeedsConfirm(false);
    const creds = { email: email.trim(), password };
    if (!creds.email || !creds.password) return setMsg({ text: 'Enter your email and password.', error: true });
    if (kind === 'up' && creds.password.length < 6) return setMsg({ text: 'Password must be at least 6 characters.', error: true });
    setBusy(true);
    try {
      const { error, data } = kind === 'in'
        ? await supabase.auth.signInWithPassword(creds)
        : await supabase.auth.signUp(creds);
      if (error) {
        if (/confirm/i.test(error.message)) setNeedsConfirm(true);
        return setMsg({ text: error.message, error: true });
      }
      if (kind === 'up' && !data.session) {
        if (data.user && data.user.identities?.length === 0) {
          return setMsg({ text: 'That email is already registered. Try signing in.', error: true });
        }
        setNeedsConfirm(true);
        return setMsg({ text: 'Account created. Check your email and click the confirmation link, then sign in.', error: false });
      }
      router.back();
    } catch (e) {
      setMsg({ text: e instanceof Error ? e.message : 'Something went wrong. Check your connection.', error: true });
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim() });
    setMsg(error ? { text: error.message, error: true } : { text: 'Confirmation email sent again.', error: false });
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
          {msg && <Text accessibilityRole="alert" style={[type.body, { color: msg.error ? color.danger : color.moss }]}>{msg.text}</Text>}
          <Button title="Sign in" onPress={() => go('in')} busy={busy} />
          <Button title="Create account" variant="secondary" onPress={() => go('up')} disabled={busy} />
          {needsConfirm && <Button title="Resend confirmation email" variant="quiet" onPress={resend} disabled={busy || !email.trim()} />}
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
