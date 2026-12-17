import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'http://localhost:54321';
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? 'missing-key';

export const supabase = createClient(url, key, {
  auth: {
    storage: Platform.OS === 'web' && typeof window === 'undefined' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
});

export type Square = {
  number: number; name: string; grid_ref: string | null;
  col: number; row: number; lat: number; lng: number; summary: string;
  label: string | null; bonus: boolean;
  title: string | null; confidence: 'verified' | 'inferred' | 'guess' | null;
  summary_status: 'draft' | 'reviewed' | null;
};
export type Walk = {
  id: string; name: string; summary: string; source: string; source_url: string;
  distance_km: number | null; difficulty: 'easy' | 'moderate' | 'hard' | null;
  start_name: string | null; start_ref: string | null;
};
export type Photo = {
  id: string; user_id: string; square_number: number; storage_path: string;
  caption: string | null; is_public: boolean; hidden: boolean; created_at: string;
};
export type Profile = { id: string; display_name: string | null; avatar_path: string | null };
