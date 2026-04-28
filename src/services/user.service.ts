import api from './api';
import { IUser, IUpdateProfile } from '../types/user.types';

// Serviço de usuário. Encapsula chamadas a /users/me.
// O backend retorna envelope { data: {...} }.
// O axios wrapa em response.data → usuário está em response.data.data.

// Retorna dados do usuário autenticado.
// Garante upsert no backend no primeiro acesso pós-login.
export async function getMe(): Promise<IUser> {
  const response = await api.get<{ data: IUser }>('/users/me');
  return response.data.data;
}

// Atualiza campos do perfil do usuário autenticado.
// Apenas os campos enviados são atualizados (PATCH semântico).
export async function updateProfile(data: IUpdateProfile): Promise<IUser> {
  const response = await api.patch<{ data: IUser }>('/users/me', data);
  return response.data.data;
}
