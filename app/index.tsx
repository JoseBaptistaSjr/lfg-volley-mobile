import { Redirect } from "expo-router";

// Rota raiz redireciona para as tabs.
// O _layout.tsx cuida de redirecionar para login se não tiver sessão.
export default function Index() {
  return <Redirect href="/(tabs)/home" />;
}
