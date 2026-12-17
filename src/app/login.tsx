import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';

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
      <Text style={s.h}>Sign in to track squares and upload photos</Text>
      <TextInput style={s.in} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={s.in} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <Button title="Sign in" onPress={() => go('in')} disabled={busy} />
      <Button title="Create account" onPress={() => go('up')} disabled={busy} />
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { padding: 24, gap: 12, maxWidth: 420, width: '100%', alignSelf: 'center' },
  h: { fontSize: 18, fontWeight: '600' },
  in: { borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 10 },
});
