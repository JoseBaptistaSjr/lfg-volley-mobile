import { createClient } from '@supabase/supabase-js';
import { ChunkedSecureStore } from './chunked-secure-store';
import { IS_DEMO_MODE } from './demo';

// No modo demo o client existe, mas não é usado: valores só para construí-lo.
const supabaseUrl = IS_DEMO_MODE
  ? 'http://localhost:54321'
  : process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = IS_DEMO_MODE
  ? 'demo'
  : process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY são obrigatórias. ' +
      'Para rodar sem Supabase: cp .env.example .env (modo demo) e reinicie o Expo.',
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
