import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { IMatch, IMatchPlayer } from '../../types/match.types';
import { extractApiError } from '../../utils/error';
import { describeJoinResult, isLeavePenalized } from '../../utils/match';

interface ParticipationActionsProps {
  match: IMatch;
  // Inscrição ativa do usuário (CONFIRMED/WAITLIST), se houver
  activePlayer: IMatchPlayer | undefined;
  canJoin: boolean;
  canLeave: boolean;
  isMutating: boolean;
  onJoin: () => Promise<IMatchPlayer>;
  onLeave: () => Promise<IMatchPlayer>;
}

// Botões Entrar/Sair da partida com confirmação e feedback do resultado.
export function ParticipationActions({
  match,
  activePlayer,
  canJoin,
  canLeave,
  isMutating,
  onJoin,
  onLeave,
}: ParticipationActionsProps) {
  const isFull = match.confirmed_count >= match.max_players;

  const handleJoin = () => {
    Alert.alert(
      isFull ? 'Entrar na lista de espera?' : 'Entrar na partida?',
      isFull
        ? 'A partida está lotada. Você entra na fila e é promovido automaticamente se abrir uma vaga.'
        : 'Sua vaga será confirmada na hora.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Entrar',
          onPress: () => {
            onJoin()
              .then((player) => {
                const { title, message } = describeJoinResult(player);
                Alert.alert(title, message);
              })
              .catch((error: unknown) => {
                Alert.alert(
                  'Erro',
                  extractApiError(error, 'Erro ao entrar na partida'),
                );
              });
          },
        },
      ],
    );
  };

  const handleLeave = () => {
    // Avisar ANTES de sair quando a saída conta como furo
    const penalized = !!activePlayer && isLeavePenalized(match, activePlayer);
    const message = penalized
      ? `Faltam menos de ${match.cancel_deadline_hours}h para a partida: sair agora conta como furo no seu perfil.`
      : 'Você perderá sua vaga.';

    Alert.alert('Sair da partida?', message, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => {
          onLeave()
            .then(() => {
              Alert.alert(
                'Você saiu da partida',
                'Sua saída foi registrada com sucesso.',
              );
            })
            .catch((error: unknown) => {
              Alert.alert(
                'Erro',
                extractApiError(error, 'Erro ao sair da partida'),
              );
            });
        },
      },
    ]);
  };

  if (!canJoin && !canLeave) return null;

  return (
    <View style={styles.container}>
      {canJoin && (
        <TouchableOpacity
          style={[styles.joinButton, isMutating && styles.disabled]}
          onPress={handleJoin}
          disabled={isMutating}
          accessibilityRole="button"
        >
          <Text style={styles.joinText}>
            {isFull ? 'Entrar na lista de espera' : 'Entrar na partida'}
          </Text>
        </TouchableOpacity>
      )}

      {canLeave && (
        <TouchableOpacity
          style={[styles.leaveButton, isMutating && styles.disabled]}
          onPress={handleLeave}
          disabled={isMutating}
          accessibilityRole="button"
        >
          <Text style={styles.leaveText}>
            {activePlayer?.position
              ? `Sair da lista de espera (${activePlayer.position}º)`
              : 'Sair da partida'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.white,
    marginBottom: 8,
  },
  joinButton: {
    height: 48,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  leaveButton: {
    height: 48,
    borderRadius: 8,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.danger,
  },
  leaveText: {
    color: Colors.danger,
    fontSize: 16,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});
