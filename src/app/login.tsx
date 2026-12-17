import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui';
import { color, font, radius, space, type } from '@/theme';

import { supabase } from '@/lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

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
    <View style={s.wrap}>
      <Text style={type.title} accessibilityRole="header">Keep your own record</Text>
      <Text style={type.body}>Tick off the squares you have visited and keep your photos, private or public.</Text>
      <View style={s.form}>
        <Text style={type.label}>Email</Text>
        <TextInput style={s.in} autoCapitalize="none" autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <Text style={type.label}>Password</Text>
        <TextInput style={s.in} secureTextEntry autoComplete="current-password" value={password} onChangeText={setPassword} />
      </View>
      <Button title="Sign in" onPress={() => go('in')} busy={busy} />
      <Button title="Create account" variant="secondary" onPress={() => go('up')} disabled={busy} />
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { padding: space.xl, gap: space.lg, maxWidth: 420, width: '100%', alignSelf: 'center' },
  form: { gap: space.sm },
  in: { borderWidth: 1, borderColor: color.line, borderRadius: radius.md, paddingHorizontal: space.md, minHeight: 48, fontFamily: font.body, fontSize: 16, color: color.ink, backgroundColor: color.surface },
});
