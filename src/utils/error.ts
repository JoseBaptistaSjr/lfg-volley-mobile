import { AxiosError } from 'axios';

// Extrai uma mensagem legível de qualquer erro lançado por uma chamada Axios.
// Ordem de preferência:
//   1. Timeout (código ECONNABORTED ou ETIMEDOUT)
//   2. Sem resposta do servidor (erro de rede)
//   3. response.data.message (string ou array — NestJS usa array em erros de validação)
//   4. response.data.error
//   5. error.message
//   6. fallback fornecido pelo chamador
export function extractApiError(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<{
    message?: string | string[];
    error?: string;
  }>;

  // Timeout
  if (
    axiosError.code === 'ECONNABORTED' ||
    axiosError.code === 'ETIMEDOUT' ||
    axiosError.message?.toLowerCase().includes('timeout')
  ) {
    return 'Tempo de resposta excedido. Tente novamente.';
  }

  // Sem resposta — servidor fora ou sem internet
  if (axiosError.request && !axiosError.response) {
    return 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.';
  }

  // Mensagem do backend
  const data = axiosError.response?.data;

  if (data?.message) {
    // NestJS retorna array em erros de validação de class-validator
    if (Array.isArray(data.message)) {
      return data.message[0] ?? fallback;
    }
    return data.message;
  }

  if (data?.error) {
    return data.error;
  }

  if ((error as Error).message) {
    return (error as Error).message;
  }

  return fallback;
}
