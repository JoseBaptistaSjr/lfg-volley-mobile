import { Stack } from 'expo-router';
import { Colors } from '../../src/constants/colors';

const headerStyle = {
  backgroundColor: Colors.primary,
} as const;

const headerOptions = {
  headerStyle,
  headerTintColor: Colors.white,
  headerTitleStyle: { fontWeight: '700' as const },
};

// Layout do grupo match com header habilitado para telas de criação e detalhe.
export default function MatchLayout() {
  return (
    <Stack screenOptions={headerOptions}>
      <Stack.Screen name="create" options={{ title: 'Criar Partida' }} />
      <Stack.Screen name="[id]" options={{ title: 'Detalhes' }} />
    </Stack>
  );
}
