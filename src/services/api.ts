import axios from 'axios';
import { BASE_URL } from '../constants/api';

// Instância axios centralizada para todas as chamadas ao backend.
// Interceptors de auth e tratamento de erro 401 serão implementados na Etapa 02,
// após integração com Supabase Auth.
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de request: injetará o token JWT do Supabase.
// TODO Etapa 02: obter sessão do Supabase e adicionar Authorization header.
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error),
);

// Interceptor de response: tratará erros globais da API.
// TODO Etapa 02: tratar 401 redirecionando para tela de login.
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);

export default api;
