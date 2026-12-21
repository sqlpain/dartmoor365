import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { initPurchases, nativeEntitled, purchasesConfigured } from './purchases';
import { useSession } from './session';
import { supabase } from './supabase';

// Explorer = the one-off paid unlock. Source of truth is public.entitlements in Supabase (written by the
// RevenueCat webhook), so web and apps agree. On native we also trust RevenueCat's own answer straight
// after a purchase, because the webhook can take a few seconds.
// Placeholder: until RevenueCat keys exist, a dev build can fake the unlock locally (never in production).
const DEV_FLAG = (uid: string) => `dev-explorer:${uid}`;
export const placeholderEnabled = __DEV__ && !purchasesConfigured;

type Ctx = { explorer: boolean; loading: boolean; refresh: () => Promise<void>; devUnlock: (on: boolean) => Promise<void> };
const C = createContext<Ctx>({ explorer: false, loading: true, refresh: async () => {}, devUnlock: async () => {} });

export function EntitlementProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const uid = session?.user.id ?? null;
  const [explorer, setExplorer] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!uid) { setExplorer(false); setLoading(false); return; }
    const [{ data }, native, dev] = await Promise.all([
      supabase.from('entitlements').select('active, expires_at').eq('entitlement', 'explorer').maybeSingle(),
      nativeEntitled().catch(() => false),
      placeholderEnabled ? AsyncStorage.getItem(DEV_FLAG(uid)) : Promise.resolve(null),
    ]);
    const db = !!data?.active && (!data.expires_at || new Date(data.expires_at) > new Date());
    setExplorer(db || native || dev === '1');
    setLoading(false);
  }, [uid]);

  useEffect(() => { initPurchases(uid).catch(() => {}).finally(refresh); }, [uid, refresh]);
  const devUnlock = useCallback(async (on: boolean) => {
    if (!uid || !placeholderEnabled) return;
    await AsyncStorage.setItem(DEV_FLAG(uid), on ? '1' : '0'); await refresh();
  }, [uid, refresh]);

  const value = useMemo(() => ({ explorer, loading, refresh, devUnlock }), [explorer, loading, refresh, devUnlock]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useEntitlement = () => useContext(C);
