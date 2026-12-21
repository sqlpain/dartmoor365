import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StoreBadges } from '@/components/store-badges';
import { Button, Eyebrow, Rule } from '@/components/ui';
import { placeholderEnabled, useEntitlement } from '@/lib/entitlement';
import { clearOffline, offlineSavedAt, saveOffline } from '@/lib/offline';
import { buy, getOffer, purchasesConfigured, purchasesSupported, restore, type Offer } from '@/lib/purchases';
import { useSession } from '@/lib/session';
import { color, font, radius, space, type } from '@/theme';

const FEATURES: [string, string][] = [
  ['Works without signal', 'Square names, summaries and walks saved on your phone for the moor, where there is often no reception.'],
  ['GPS auto tick-off', 'Open the map while you walk and the app offers to mark each new square as you enter it.'],
  ['More to come', 'Tor checklist, richer log book and statistics, and exports are planned, and Explorer includes them.'],
];

export default function ExplorerScreen() {
  const { session } = useSession();
  const { explorer, refresh, devUnlock } = useEntitlement();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => { getOffer().then(setOffer).catch(() => setOffer(null)); }, []);
  useEffect(() => { if (explorer) offlineSavedAt().then(setSaved); }, [explorer]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); } catch (e: any) { if (!e?.userCancelled) Alert.alert('Something went wrong', e?.message ?? 'Please try again.'); } finally { setBusy(false); }
  };
  const purchase = () => run(async () => {
    if (!session) return router.push('/login');
    if (!offer || !(await buy(offer))) return;
    await refresh(); Alert.alert('Explorer unlocked', 'Thank you. Your unlock is tied to your account, so it also works on the website and on other devices.');
  });
  const doRestore = () => run(async () => {
    if (!session) return router.push('/login');
    const ok = await restore(); await refresh();
    Alert.alert(ok ? 'Purchase restored' : 'Nothing to restore', ok ? 'Explorer is unlocked.' : 'We could not find an Explorer purchase for this store account.');
  });
  const download = () => run(async () => { const n = await saveOffline(); setSaved(await offlineSavedAt()); Alert.alert('Saved for offline', `${n} squares are now stored on this device.`); });

  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={{ gap: space.md }}>
        <Rule /><Eyebrow>Explorer</Eyebrow>
        <Text style={type.title} accessibilityRole="header">Take the moor with you</Text>
        <Text style={type.body}>The map, every square summary, directions and ticking off squares stay free. Explorer is a one-off purchase, with no subscription, that adds tools for walking out there.</Text>
      </View>

      <View style={s.panel}>
        {FEATURES.map(([t, d]) => (<View key={t} style={{ gap: 2 }}><Text style={s.ft}>{t}</Text><Text style={type.small}>{d}</Text></View>))}
      </View>

      {explorer ? (
        <View style={s.panel}>
          <Text style={s.ft}>Explorer is unlocked</Text>
          <Text style={type.small}>{saved ? `Offline copy saved ${new Date(saved).toLocaleString()}.` : 'No offline copy saved yet.'}</Text>
          <Button title="Save squares for offline" onPress={download} busy={busy} />
          {saved ? <Button title="Remove offline copy" variant="quiet" onPress={() => clearOffline().then(() => setSaved(null))} /> : null}
          {placeholderEnabled ? <Button title="Dev only: lock again" variant="quiet" onPress={() => devUnlock(false)} /> : null}
        </View>
      ) : purchasesSupported ? (
        <View style={s.panel}>
          <Text style={s.price}>{offer ? offer.price : '\u2014'}</Text>
          <Text style={type.small}>One-off purchase. Tied to your account, restorable at any time.</Text>
          {purchasesConfigured
            ? <Button title={offer ? `Unlock Explorer for ${offer.price}` : 'Unlock Explorer'} onPress={purchase} busy={busy} disabled={!offer} />
            : <Text style={type.small}>Purchases are not set up yet (no store keys configured).</Text>}
          {placeholderEnabled && session ? <Button title="Dev only: simulate purchase" variant="secondary" onPress={() => devUnlock(true)} /> : null}
          <Button title="Restore purchase" variant="quiet" onPress={doRestore} busy={busy} disabled={!purchasesConfigured} />
          {!session ? <Text style={type.small}>Sign in first so the unlock is saved to your account.</Text> : null}
        </View>
      ) : (
        <View style={s.panel}>
          <Text style={s.ft}>Get Explorer in the app</Text>
          <Text style={type.small}>Explorer is bought in the iPhone or Android app. Once bought, sign in with the same account and it also unlocks here on the website.</Text>
          <StoreBadges />
        </View>
      )}
      {Platform.OS !== 'web' ? <Text style={type.small}>Payment is taken by your app store. Dartmoor 365 is an unofficial companion to the book by John Hayward.</Text> : null}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: { padding: space.xl, paddingTop: space.xxl, gap: space.xl, maxWidth: 540, width: '100%', alignSelf: 'center' },
  panel: { padding: space.lg, borderRadius: radius.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, gap: space.md },
  ft: { fontFamily: font.bodyStrong, fontSize: 16, color: color.ink },
  price: { fontFamily: font.display, fontSize: 32, color: color.moss },
});
