import { ChunkedSecureStore } from './chunked-secure-store';

// SecureStore simulado com o limite real de 2048 bytes por valor
const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    if (new TextEncoder().encode(value).length > 2048) {
      throw new Error('Value too large for SecureStore');
    }
    mockStore.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockStore.delete(key);
  }),
}));

const KEY = 'sb-project-auth-token';

describe('ChunkedSecureStore', () => {
  beforeEach(() => mockStore.clear());

  it('salva e lê valores maiores que o limite do SecureStore', async () => {
    // Sessão grande com caracteres multibyte (nome com acentos)
    const session = JSON.stringify({ user: { name: 'João Ação'.repeat(500) } });

    await ChunkedSecureStore.setItem(KEY, session);

    await expect(ChunkedSecureStore.getItem(KEY)).resolves.toBe(session);
    expect(mockStore.size).toBeGreaterThan(2);
  });

  it('lê sessões salvas no formato antigo (chave única)', async () => {
    mockStore.set(KEY, 'legacy-session');

    await expect(ChunkedSecureStore.getItem(KEY)).resolves.toBe(
      'legacy-session',
    );
  });

  it('migra do formato antigo e limpa pedaços excedentes ao encolher', async () => {
    mockStore.set(KEY, 'legacy-session');
    await ChunkedSecureStore.setItem(KEY, 'x'.repeat(3000));
    await ChunkedSecureStore.setItem(KEY, 'pequeno');

    await expect(ChunkedSecureStore.getItem(KEY)).resolves.toBe('pequeno');
    // Só o contador e um pedaço; a chave antiga foi removida
    expect([...mockStore.keys()].sort()).toEqual([
      `${KEY}__0`,
      `${KEY}__chunks`,
    ]);
  });

  it('remove todos os pedaços no logout', async () => {
    await ChunkedSecureStore.setItem(KEY, 'y'.repeat(5000));
    await ChunkedSecureStore.removeItem(KEY);

    expect(mockStore.size).toBe(0);
    await expect(ChunkedSecureStore.getItem(KEY)).resolves.toBeNull();
  });
});
