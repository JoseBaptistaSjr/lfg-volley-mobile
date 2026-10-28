import { extractApiError } from './error';

describe('extractApiError', () => {
  it('usa a mensagem do backend', () => {
    const error = { response: { data: { message: 'Partida não encontrada' } } };
    expect(extractApiError(error, 'fallback')).toBe('Partida não encontrada');
  });

  it('usa a primeira mensagem de erros de validação (array do NestJS)', () => {
    const error = {
      response: { data: { message: ['min_players deve ser >= 4', 'outro'] } },
    };
    expect(extractApiError(error, 'fallback')).toBe(
      'min_players deve ser >= 4',
    );
  });

  it('traduz timeout', () => {
    expect(extractApiError({ code: 'ECONNABORTED' }, 'fallback')).toMatch(
      /Tempo de resposta/,
    );
  });

  it('identifica falha de rede (request sem response)', () => {
    expect(
      extractApiError({ request: {}, message: 'Network Error' }, 'fb'),
    ).toMatch(/conectar ao servidor/);
  });

  it('usa o fallback quando não há informação', () => {
    expect(extractApiError({}, 'Erro ao buscar partidas')).toBe(
      'Erro ao buscar partidas',
    );
  });
});
