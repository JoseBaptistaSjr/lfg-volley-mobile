import api from './api';

// Registra ou atualiza o push token do dispositivo no backend.
// Upsert: se o deviceId já existe, atualiza o token.
export async function registerToken(
  token: string,
  deviceId: string,
): Promise<void> {
  await api.post('/notifications/token', { token, device_id: deviceId });
}

// Desativa o push token do dispositivo informado.
// Chamado ao fazer logout para parar de receber notificações.
export async function deactivateToken(deviceId: string): Promise<void> {
  await api.delete(`/notifications/token/${deviceId}`);
}
