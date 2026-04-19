// URL base do backend. Em produção, virá de EXPO_PUBLIC_API_URL.
// Fallback para localhost em desenvolvimento sem .env configurado.
export const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
