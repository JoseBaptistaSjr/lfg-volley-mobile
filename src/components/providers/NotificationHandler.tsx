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

    return () => {
      foregroundSub.remove();
      tapSub.remove();
    };
  }, [router]);

  return null;
}
