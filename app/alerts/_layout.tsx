import { Stack } from 'expo-router';
import { Colors } from '../../src/constants/colors';

export default function AlertsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: Colors.white,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Meus Alertas' }} />
    </Stack>
  );
}
