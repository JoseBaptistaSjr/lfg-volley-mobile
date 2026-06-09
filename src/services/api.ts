import axios from 'axios';
import { BASE_URL } from '../constants/api';
import { supabase } from '../config/supabase';

// Instância axios centralizada para todas as chamadas ao backend.
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de request: injeta token JWT do Supabase em todas as requests.
api.interceptors.request.use(
  async (config) => {
    // Obtém a sessão atual do Supabase SDK.
    // O SDK gerencia refresh de token automaticamente via SecureStore.
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Interceptor de response: trata erros globais da API.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Token expirado ou inválido — encerrar sessão e redirecionar para login.
    // O redirecionamento real é feito pelo _layout.tsx via onAuthStateChange.
    if (error.response?.status === 401) {
      await supabase.auth.signOut();
    }

    return Promise.reject(error);
  },
);

export default api;
