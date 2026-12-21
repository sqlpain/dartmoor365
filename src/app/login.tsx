import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui';
import { color, font, radius, space, type } from '@/theme';

import { supabase } from '@/lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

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
    <View style={s.wrap}>
      <Text style={type.title} accessibilityRole="header">Keep your own record</Text>
      <Text style={type.body}>Tick off the squares you have visited and keep your photos, private or public.</Text>
      <View style={s.form}>
        <Text style={type.label}>Email</Text>
        <TextInput style={s.in} autoCapitalize="none" autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Text style={type.label}>Password</Text>
        <TextInput style={s.in} secureTextEntry autoComplete="current-password" value={password} onChangeText={setPassword} />
      </View>
      {msg && <Text accessibilityRole="alert" style={[type.body, { color: msg.error ? '#b00020' : '#1b5e20' }]}>{msg.text}</Text>}
      <Button title="Sign in" onPress={() => go('in')} busy={busy} />
      <Button title="Create account" variant="secondary" onPress={() => go('up')} disabled={busy} />
      {needsConfirm && <Button title="Resend confirmation email" variant="secondary" onPress={resend} disabled={busy || !email.trim()} />}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { padding: space.xl, gap: space.lg, maxWidth: 420, width: '100%', alignSelf: 'center' },
  form: { gap: space.sm },
  in: { borderWidth: 1, borderColor: color.line, borderRadius: radius.md, paddingHorizontal: space.md, minHeight: 48, fontFamily: font.body, fontSize: 16, color: color.ink, backgroundColor: color.surface },
});
