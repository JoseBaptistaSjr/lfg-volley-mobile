import { Tabs } from 'expo-router';

// Layout das tabs principais. Ícones reais serão adicionados na Etapa 11.
// Expo Router infere as tabs automaticamente pela estrutura de arquivos.
export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="home" options={{ title: 'Início' }} />
      <Tabs.Screen name="my-matches" options={{ title: 'Minhas Partidas' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
