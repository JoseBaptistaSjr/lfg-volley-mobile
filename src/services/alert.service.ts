import api from './api';
import { IAlert, ICreateAlert, IUpdateAlert } from '../types/alert.types';

// Cria um novo alerta geoespacial "Me Avise".
export async function create(data: ICreateAlert): Promise<IAlert> {
  const response = await api.post<{ data: IAlert }>('/alerts', data);
  return response.data.data;
}

// Lista todos os alertas do usuário autenticado.
export async function findByUser(): Promise<IAlert[]> {
  const response = await api.get<{ data: IAlert[] }>('/alerts');
  return response.data.data;
}

// Atualiza campos de um alerta (incluindo active para ativar/desativar).
export async function update(
  alertId: string,
  data: IUpdateAlert,
): Promise<IAlert> {
  const response = await api.patch<{ data: IAlert }>(
    `/alerts/${alertId}`,
    data,
  );
  return response.data.data;
}

// Remove permanentemente um alerta. Backend retorna 204 No Content.
export async function remove(alertId: string): Promise<void> {
  await api.delete(`/alerts/${alertId}`);
}
