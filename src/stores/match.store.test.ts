import { useMatchStore } from './match.store';
import * as matchService from '../services/match.service';
import * as matchPlayerService from '../services/match-player.service';
import { makeMatch, makePlayer } from '../test/factories';
import { MatchPlayerStatus } from '../constants/enums';

// Factories evitam carregar o client HTTP real (que exige o .env do Supabase)
jest.mock('../services/match.service', () => ({
  findNearby: jest.fn(),
  findOne: jest.fn(),
}));
jest.mock('../services/match-player.service', () => ({
  listPlayers: jest.fn(),
  join: jest.fn(),
  leave: jest.fn(),
}));

const findNearby = jest.mocked(matchService.findNearby);
const findOne = jest.mocked(matchService.findOne);
const listPlayers = jest.mocked(matchPlayerService.listPlayers);
const join = jest.mocked(matchPlayerService.join);

const SP = { latitude: -23.56, longitude: -46.65 };
const page = (ids: string[], pageNumber = 1, total = ids.length) => ({
  data: ids.map((id) => makeMatch({ id })),
  meta: { page: pageNumber, limit: 2, total },
});

// Promise controlável para simular respostas que chegam fora de ordem
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

const initialState = useMatchStore.getState();

describe('useMatchStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useMatchStore.getState().clearSelected();
    useMatchStore.setState(initialState, true);
  });

  describe('listagem', () => {
    it('carrega a primeira página com o indicador de carga inicial', async () => {
      findNearby.mockResolvedValue(page(['a', 'b']));

      const pending = useMatchStore.getState().fetchNearby(SP);
      expect(useMatchStore.getState().isLoadingList).toBe(true);
      await pending;

      const state = useMatchStore.getState();
      expect(state.isLoadingList).toBe(false);
      expect(state.matches.map((m) => m.id)).toEqual(['a', 'b']);
      expect(findNearby).toHaveBeenCalledWith({
        ...SP,
        radius_km: 10,
        page: 1,
      });
    });

    it('pull-to-refresh usa o próprio indicador, sem o de carga inicial', async () => {
      findNearby.mockResolvedValue(page(['a']));

      const pending = useMatchStore
        .getState()
        .fetchNearby(SP, { refresh: true });
      expect(useMatchStore.getState().isRefreshingList).toBe(true);
      expect(useMatchStore.getState().isLoadingList).toBe(false);
      await pending;
    });

    it('descarta a resposta de uma busca antiga que chega depois da nova', async () => {
      const slow = deferred<ReturnType<typeof page>>();
      findNearby
        .mockReturnValueOnce(slow.promise)
        .mockResolvedValueOnce(page(['novo']));

      const first = useMatchStore.getState().fetchNearby(SP);
      await useMatchStore.getState().fetchNearby(SP); // filtro trocado
      slow.resolve(page(['antigo']));
      await first;

      expect(useMatchStore.getState().matches.map((m) => m.id)).toEqual([
        'novo',
      ]);
    });

    it('anexa a próxima página e para quando não há mais resultados', async () => {
      findNearby
        .mockResolvedValueOnce(page(['a', 'b'], 1, 3))
        .mockResolvedValueOnce(page(['c'], 2, 3));

      await useMatchStore.getState().fetchNearby(SP);
      await useMatchStore.getState().fetchMore(SP);
      await useMatchStore.getState().fetchMore(SP); // já está tudo carregado

      expect(useMatchStore.getState().matches.map((m) => m.id)).toEqual([
        'a',
        'b',
        'c',
      ]);
      expect(findNearby).toHaveBeenCalledTimes(2);
    });

    it('envia o filtro de nível quando selecionado', async () => {
      findNearby.mockResolvedValue(page([]));
      useMatchStore.getState().setFilter('level', 'ADVANCED' as never);

      await useMatchStore.getState().fetchNearby(SP);

      expect(findNearby).toHaveBeenCalledWith(
        expect.objectContaining({ level: 'ADVANCED' }),
      );
    });

    it('expõe a mensagem de erro da API', async () => {
      findNearby.mockRejectedValue({
        response: {
          data: { message: 'latitude must be a latitude string or number' },
        },
      });

      await useMatchStore.getState().fetchNearby(SP);

      expect(useMatchStore.getState().listError).toBe(
        'latitude must be a latitude string or number',
      );
    });
  });

  describe('detalhe', () => {
    it('descarta a resposta da partida anterior após navegar para outra', async () => {
      const slowMatch = deferred<ReturnType<typeof makeMatch>>();
      findOne
        .mockReturnValueOnce(slowMatch.promise)
        .mockResolvedValueOnce(makeMatch({ id: 'B' }));
      listPlayers.mockResolvedValue([]);

      const loadA = useMatchStore.getState().loadDetail('A');
      await useMatchStore.getState().loadDetail('B');
      slowMatch.resolve(makeMatch({ id: 'A' }));
      await loadA;

      expect(useMatchStore.getState().selectedMatch?.id).toBe('B');
    });

    it('entrar devolve o resultado e sincroniza sem acionar o spinner de refresh', async () => {
      findOne.mockResolvedValue(makeMatch({ id: 'A' }));
      listPlayers.mockResolvedValue([]);
      await useMatchStore.getState().loadDetail('A');

      const waitlisted = makePlayer({
        status: MatchPlayerStatus.WAITLIST,
        position: 2,
      });
      join.mockResolvedValue(waitlisted);
      findOne.mockResolvedValue(makeMatch({ id: 'A', confirmed_count: 6 }));

      const pending = useMatchStore.getState().joinMatch('A');
      expect(useMatchStore.getState().isMutating).toBe(true);
      await expect(pending).resolves.toEqual(waitlisted);

      const state = useMatchStore.getState();
      expect(state.isMutating).toBe(false);
      expect(state.isRefreshingDetail).toBe(false);
      expect(state.selectedMatch?.confirmed_count).toBe(6);
    });

    it('propaga o erro ao entrar para a tela exibir o alerta', async () => {
      join.mockRejectedValue(new Error('Você já está inscrito'));

      await expect(useMatchStore.getState().joinMatch('A')).rejects.toThrow(
        'Você já está inscrito',
      );
      expect(useMatchStore.getState().isMutating).toBe(false);
    });
  });
});
