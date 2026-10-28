import * as SecureStore from 'expo-secure-store';

// Identificador estável e persistente do dispositivo.
// Substitui o uso de Device.deviceName/modelName, que era instável
// (deviceName muda, modelName se repete entre aparelhos) e gerava
// tokens órfãos ou sobrescrita do token de outro dispositivo.
const DEVICE_ID_KEY = 'lfg_volley_device_id';

// Cache em memória para evitar leituras repetidas do SecureStore.
let cachedDeviceId: string | null = null;

// Gera um identificador único. Usa crypto.randomUUID quando disponível;
// caso contrário, fallback simples baseado em timestamp + random.
function generateDeviceId(): string {
  const cryptoRef = (globalThis as { crypto?: { randomUUID?: () => string } })
    .crypto;

  if (cryptoRef?.randomUUID) {
    return cryptoRef.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Retorna o deviceId estável, criando-o e persistindo-o na primeira chamada.
// Reutiliza o mesmo ID em todas as chamadas seguintes (e entre execuções).
export async function getDeviceId(): Promise<string> {
  if (cachedDeviceId) return cachedDeviceId;

  const existing = await SecureStore.getItemAsync(DEVICE_ID_KEY);
  if (existing) {
    cachedDeviceId = existing;
    return existing;
  }

  const id = generateDeviceId();
  await SecureStore.setItemAsync(DEVICE_ID_KEY, id);
  cachedDeviceId = id;
  return id;
}

// Lê o deviceId já existente sem criar um novo.
// Usado no logout para só desativar o token se o dispositivo já tiver um ID
// (evita gerar um ID órfão e chamar o backend à toa).
export async function peekDeviceId(): Promise<string | null> {
  if (cachedDeviceId) return cachedDeviceId;

  const existing = await SecureStore.getItemAsync(DEVICE_ID_KEY);
  cachedDeviceId = existing;
  return existing;
}
