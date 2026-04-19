import { Stack } from 'expo-router';

// Layout raiz da aplicação. Define o Stack navigator global.
// Redirecionamento auth → login será implementado na Etapa 02.
export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="match" />
    </Stack>
  );
}
