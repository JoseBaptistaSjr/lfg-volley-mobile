import * as SecureStore from 'expo-secure-store';

// O SecureStore limita cada valor a ~2048 bytes, e a sessão do Supabase
// (access + refresh token + user metadata) costuma passar disso.
// Este adapter divide o valor em pedaços salvos em chaves separadas,
// mantendo tudo criptografado no Keychain/Keystore — sem AsyncStorage.
//
// Layout das chaves para um `key`:
//   `${key}__chunks` → quantidade de pedaços
//   `${key}__0`, `${key}__1`, ... → conteúdo
//
// 600 caracteres por pedaço: mesmo com caracteres de até 3 bytes em UTF-8
// (ex.: acentos no nome do usuário) fica abaixo do limite de 2048 bytes.
const CHUNK_SIZE = 600;

const countKey = (key: string) => `${key}__chunks`;
const chunkKey = (key: string, index: number) => `${key}__${index}`;

async function readCount(key: string): Promise<number> {
  const raw = await SecureStore.getItemAsync(countKey(key));
  return raw ? parseInt(raw, 10) : 0;
}

async function removeChunks(
  key: string,
  from: number,
  to: number,
): Promise<void> {
  for (let i = from; i < to; i++) {
    await SecureStore.deleteItemAsync(chunkKey(key, i));
  }
}

export const ChunkedSecureStore = {
  getItem: async (key: string): Promise<string | null> => {
    const count = await readCount(key);

    // Sem metadados: valor salvo no formato antigo (chave única) ou inexistente
    if (count === 0) return SecureStore.getItemAsync(key);

    const chunks: string[] = [];
    for (let i = 0; i < count; i++) {
      const chunk = await SecureStore.getItemAsync(chunkKey(key, i));
      // Pedaço faltando = valor corrompido; tratar como sessão inexistente
      if (chunk === null) return null;
      chunks.push(chunk);
    }

    return chunks.join('');
  },

  setItem: async (key: string, value: string): Promise<void> => {
    const previousCount = await readCount(key);
    const count = Math.max(1, Math.ceil(value.length / CHUNK_SIZE));

    for (let i = 0; i < count; i++) {
      await SecureStore.setItemAsync(
        chunkKey(key, i),
        value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE),
      );
    }
    await SecureStore.setItemAsync(countKey(key), String(count));

    // Limpa pedaços excedentes de um valor anterior maior e o formato antigo
    await removeChunks(key, count, previousCount);
    await SecureStore.deleteItemAsync(key);
  },

  removeItem: async (key: string): Promise<void> => {
    const count = await readCount(key);
    await removeChunks(key, 0, count);
    await SecureStore.deleteItemAsync(countKey(key));
    await SecureStore.deleteItemAsync(key);
  },
};
