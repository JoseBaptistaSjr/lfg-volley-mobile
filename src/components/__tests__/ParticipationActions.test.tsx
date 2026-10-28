import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ParticipationActions } from '../match/ParticipationActions';
import { makeMatch, makePlayer } from '../../test/factories';
import { MatchPlayerStatus } from '../../constants/enums';

const baseProps = {
  activePlayer: undefined,
  canJoin: true,
  canLeave: false,
  isMutating: false,
  onJoin: jest.fn(),
  onLeave: jest.fn(),
};

describe('ParticipationActions', () => {
  beforeEach(() => jest.spyOn(Alert, 'alert').mockImplementation(() => {}));
  afterEach(() => jest.restoreAllMocks());

  it('oferece entrar direto quando há vaga', async () => {
    await render(<ParticipationActions {...baseProps} match={makeMatch()} />);

    expect(screen.getByText('Entrar na partida')).toBeTruthy();
  });

  it('deixa claro que é lista de espera quando a partida está lotada', async () => {
    const full = makeMatch({ confirmed_count: 6, max_players: 6 });
    await render(<ParticipationActions {...baseProps} match={full} />);

    await fireEvent.press(screen.getByText('Entrar na lista de espera'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Entrar na lista de espera?',
      expect.stringContaining('lotada'),
      expect.any(Array),
    );
  });

  it('avisa que sair agora conta como furo', async () => {
    // Partida em 1h, prazo sem penalidade de 2h
    const soon = makeMatch({
      scheduled_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      cancel_deadline_hours: 2,
    });
    await render(
      <ParticipationActions
        {...baseProps}
        match={soon}
        canJoin={false}
        canLeave
        activePlayer={makePlayer()}
      />,
    );

    await fireEvent.press(screen.getByText('Sair da partida'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Sair da partida?',
      expect.stringContaining('conta como furo'),
      expect.any(Array),
    );
  });

  it('mostra a posição na fila para quem está na waitlist', async () => {
    await render(
      <ParticipationActions
        {...baseProps}
        match={makeMatch()}
        canJoin={false}
        canLeave
        activePlayer={makePlayer({
          status: MatchPlayerStatus.WAITLIST,
          position: 2,
        })}
      />,
    );

    expect(screen.getByText('Sair da lista de espera (2º)')).toBeTruthy();
  });

  it('desabilita os botões durante a ação', async () => {
    await render(
      <ParticipationActions {...baseProps} match={makeMatch()} isMutating />,
    );

    expect(screen.getByRole('button')).toBeDisabled();
  });
});
