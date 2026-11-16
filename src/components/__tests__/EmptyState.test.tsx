import { fireEvent, render, screen } from '@testing-library/react-native';
import { EmptyState } from '../ui/EmptyState';

describe('EmptyState', () => {
  it('renderiza título e mensagem sem botão por padrão', async () => {
    await render(
      <EmptyState title="Nada por aqui" message="Volte mais tarde" />,
    );

    expect(screen.getByText('Nada por aqui')).toBeTruthy();
    expect(screen.getByText('Volte mais tarde')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('executa a ação ao tocar no botão', async () => {
    const onAction = jest.fn();
    await render(
      <EmptyState
        title="Erro"
        actionLabel="Tentar novamente"
        onAction={onAction}
      />,
    );

    await fireEvent.press(
      screen.getByRole('button', { name: 'Tentar novamente' }),
    );

    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
