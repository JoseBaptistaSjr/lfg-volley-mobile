import { Stack } from 'expo-router';
import { Colors } from '../../src/constants/colors';

export default function ProfileLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: Colors.white,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen name="edit" options={{ title: 'Editar Perfil' }} />
    </Stack>
  );
}
