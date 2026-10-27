import { createClient } from '@supabase/supabase-js';
import { ChunkedSecureStore } from './chunked-secure-store';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY são obrigatórias',
  );
}

// Client Supabase com sessão persistida via SecureStore (em pedaços —
// ver chunked-secure-store.ts sobre o limite de 2048 bytes).
// O SDK gerencia refresh de token automaticamente.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ChunkedSecureStore,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
