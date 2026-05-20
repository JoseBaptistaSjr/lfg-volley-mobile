import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { registerToken } from '../../services/notification.service';

// Componente invisível (retorna null) que registra o push token no backend.
// É um componente (não hook) para permitir renderização condicional no layout.
// Push só funciona em device físico — emuladores retornam silenciosamente.
//
// NOTA PARA EAS BUILD: getExpoPushTokenAsync() precisa de projectId.
// Adicionar: { experienceId: '@seu-usuario/lfg-volley', projectId: '...' }
// O projectId está em app.json > expo.extra.eas.projectId após `eas init`.
export default function PushNotificationRegistrar() {
  useEffect(() => {
    void registerPushToken();
  }, []);

  return null;
}

async function registerPushToken() {
  // Push não funciona em emuladores/simuladores — retornar silenciosamente
  if (!Device.isDevice) return;

  try {
    // Configurar canal Android (obrigatório para Android 8+)
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Notificações',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
      });
    }

    // Verificar permissão existente
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    // Permissão negada — retornar silenciosamente (sem Alert)
    if (finalStatus !== 'granted') return;

    // Obter token Expo Push
    const tokenData = await Notifications.getExpoPushTokenAsync();
    const token = tokenData.data;

    // Device ID para gerenciar múltiplos dispositivos por usuário
    const deviceId =
      Device.deviceName ?? Device.modelName ?? 'unknown-device';

    // Registrar no backend — falha silenciosa (push é best-effort)
    await registerToken(token, deviceId);
  } catch {
    // Push é best-effort — nunca propagar erro para o usuário
    __DEV__ && console.warn('[PushNotificationRegistrar] Falha ao registrar token');
  }
}
