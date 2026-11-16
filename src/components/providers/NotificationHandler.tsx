import { useEffect } from 'react';
import { Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';

// Push remoto foi removido do Expo Go no SDK 53+.
const isExpoGo = Constants.executionEnvironment === 'storeClient';

// Configura o handler de foreground apenas fora do Expo Go.
if (!isExpoGo) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: false,
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Id da última notificação tocada já tratada. Em escopo de módulo para
// sobreviver a remontagens do componente (ex.: logout → login).
let lastHandledId: string | null = null;

// Componente invisível (retorna null) que escuta notificações.
// É um componente (não hook) para permitir renderização condicional no layout.
export default function NotificationHandler() {
  const router = useRouter();

  useEffect(() => {
    // Expo Go não suporta push remoto — não registrar listeners
    if (isExpoGo) return;

    const foregroundSub = Notifications.addNotificationReceivedListener(
      (notification) => {
        const title = notification.request.content.title ?? 'Falta 1';
        const body = notification.request.content.body ?? '';
        Alert.alert(title, body);
      },
    );

    // Abre a partida referenciada pela notificação tocada.
    // Guarda o id da última resposta tratada para não navegar duas vezes
    // quando o listener e o getLastNotificationResponseAsync entregam a mesma.
    const openFromResponse = (
      response: Notifications.NotificationResponse | null,
    ) => {
      if (!response) return;

      const responseId = response.notification.request.identifier;
      if (responseId === lastHandledId) return;
      lastHandledId = responseId;

      const data = response.notification.request.content.data as
        Record<string, string> | undefined;

      const matchId = data?.matchId;
      if (matchId) {
        router.push(`/match/${matchId}`);
      }
    };

    // App aberto pelo toque na notificação (cold start): o evento aconteceu
    // antes deste componente montar, então o listener abaixo não o recebe.
    void Notifications.getLastNotificationResponseAsync().then(
      openFromResponse,
    );

    const tapSub =
      Notifications.addNotificationResponseReceivedListener(openFromResponse);

    return () => {
      foregroundSub.remove();
      tapSub.remove();
    };
  }, [router]);

  return null;
}
