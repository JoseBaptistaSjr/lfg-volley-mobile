import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { registerToken } from '../../services/notification.service';
import { getDeviceId } from '../../utils/device-id';

// Push remoto foi removido do Expo Go no SDK 53+.
// Detectar via executionEnvironment e sair silenciosamente.
const isExpoGo = Constants.executionEnvironment === 'storeClient';

export default function PushNotificationRegistrar() {
  useEffect(() => {
    void registerPushToken();
  }, []);

  return null;
}

async function registerPushToken() {
  // Expo Go não suporta push remoto no SDK 53+ — sair silenciosamente
  if (isExpoGo) return;

  // Push não funciona em emuladores/simuladores — retornar silenciosamente
  if (!Device.isDevice) return;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Notificações',
        // O enum existe (re-exportado em expo-notifications/build/index.js), mas o
        // eslint-plugin-import não consegue ler o arquivo de origem no SDK 58
        // eslint-disable-next-line import/namespace
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
      });
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') return;

    // projectId é obrigatório em builds EAS (dev client e produção).
    // Preenchido em app.json → extra.eas.projectId ao rodar `eas init`.
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    if (!projectId) {
      __DEV__ &&
        console.warn(
          '[PushNotificationRegistrar] projectId do EAS ausente — rode `eas init`',
        );
      return;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = tokenData.data;

    const deviceId = await getDeviceId();

    await registerToken(token, deviceId);
  } catch (error) {
    __DEV__ &&
      console.warn(
        '[PushNotificationRegistrar] Falha ao registrar token',
        error,
      );
  }
}
