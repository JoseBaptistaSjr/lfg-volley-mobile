import { Stack } from 'expo-router';

// Layout do grupo match com header habilitado para telas de criação e detalhe.
export default function MatchLayout() {
  return (
    <Stack>
      <Stack.Screen name="create" options={{ title: 'Criar Partida' }} />
      <Stack.Screen name="[id]" options={{ title: 'Detalhes' }} />
    </Stack>
  );
}
