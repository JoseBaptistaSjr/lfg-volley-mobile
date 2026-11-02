import api from './api';
import { PlayerLevel } from '../constants/enums';

export interface IDemoUser {
  id: string;
  name: string;
  self_level: PlayerLevel;
}

// Lista os jogadores disponíveis para login. Só existe em AUTH_MODE=demo.
export async function listDemoUsers(): Promise<IDemoUser[]> {
  const response = await api.get<{ data: IDemoUser[] }>('/demo/users');
  return response.data.data;
}
