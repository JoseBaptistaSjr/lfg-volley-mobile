import { useEffect } from 'react';
import { Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';

// Configura comportamento de notificações em foreground.
// Foreground: exibe Alert com título e body (MVP — toast nativo na Etapa 13).
// Tap: extrai matchId do data e navega para /match/:matchId.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,   // Controlado pelo listener abaixo
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Componente invisível (retorna null) que escuta notificações.
// É um componente (não hook) para permitir renderização condicional no layout.
export default function NotificationHandler() {
  const router = useRouter();

  useEffect(() => {
    // Listener: notificação recebida com app em foreground
    const foregroundSub = Notifications.addNotificationReceivedListener(
      (notification) => {
        const title = notification.request.content.title ?? 'Falta 1';
        const body = notification.request.content.body ?? '';
        Alert.alert(title, body);
      },
    );

    // Listener: usuário tocou na notificação
    const tapSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as
          | Record<string, string>
          | undefined;

        const matchId = data?.matchId;
        if (matchId) {
          router.push(`/match/${matchId}`);
        }
      },
    );

    // Cleanup: remover listeners ao desmontar
    return () => {
      foregroundSub.remove();
      tapSub.remove();
    };
  }, [router]);

  return null;
}
