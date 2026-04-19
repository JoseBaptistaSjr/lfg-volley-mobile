// Tipo base do usuário autenticado.
// Expandido na Etapa 03 com campos completos do perfil.
export interface IUser {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
}
