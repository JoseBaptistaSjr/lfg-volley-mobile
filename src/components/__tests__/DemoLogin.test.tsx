import { fireEvent, render, screen } from '@testing-library/react-native';
import { DemoLogin } from '../auth/DemoLogin';
import { listDemoUsers } from '../../services/demo.service';
import { useAuthStore } from '../../stores/auth.store';
import { PlayerLevel } from '../../constants/enums';

const mockDemoLogin = jest.fn();

jest.mock('../../services/demo.service', () => ({ listDemoUsers: jest.fn() }));
jest.mock('../../stores/auth.store', () => ({ useAuthStore: jest.fn() }));

describe('DemoLogin', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .mocked(useAuthStore)
      .mockImplementation(((selector: (s: unknown) => unknown) =>
        selector({ demoLogin: mockDemoLogin })) as never);
  });

  it('lista os jogadores e entra com o escolhido', async () => {
    jest
      .mocked(listDemoUsers)
      .mockResolvedValue([
        { id: 'u1', name: 'Ana Souza', self_level: PlayerLevel.BEGINNER },
      ]);

    await render(<DemoLogin />);
    await fireEvent.press(await screen.findByText('Ana Souza'));

    expect(mockDemoLogin).toHaveBeenCalledWith('u1');
  });

  it('explica o erro e permite tentar de novo se a API estiver fora', async () => {
    jest.mocked(listDemoUsers).mockRejectedValue({ request: {} });

    await render(<DemoLogin />);

    expect(
      await screen.findByText('API de demonstração indisponível'),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Tentar novamente' }),
    ).toBeTruthy();
  });
});
