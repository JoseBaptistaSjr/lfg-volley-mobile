import * as SecureStore from 'expo-secure-store';

// Modo demo: roda o app contra a API local (AUTH_MODE=demo), sem Supabase.
// O login escolhe um jogador do seed, cujo id é o token enviado à API.
export const IS_DEMO_MODE = process.env.EXPO_PUBLIC_DEMO_MODE === 'true';

// As partidas do seed ficam em São Paulo. A demo usa um ponto fixo para que
// a Home tenha conteúdo em qualquer lugar, inclusive em emuladores.
export const DEMO_COORDS = { latitude: -23.5614, longitude: -46.6559 };

const DEMO_TOKEN_KEY = 'falta1_demo_token';

export const getDemoToken = () => SecureStore.getItemAsync(DEMO_TOKEN_KEY);
export const setDemoToken = (token: string) =>
  SecureStore.setItemAsync(DEMO_TOKEN_KEY, token);
export const clearDemoToken = () => SecureStore.deleteItemAsync(DEMO_TOKEN_KEY);
