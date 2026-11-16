import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { IMatchPlayer } from '../../types/match.types';
import { Colors } from '../../constants/colors';
import { PaymentStatus } from '../../constants/enums';
import { getConfirmedPlayers, getWaitlistPlayers } from '../../utils/match';

interface PlayerListProps {
  players: IMatchPlayer[];
  matchId: string;
  isOrganizer: boolean;
  isActionLoading?: boolean;
  onPaymentToggle?: (matchId: string, userId: string) => void;
  onRemove?: (matchId: string, userId: string) => void;
  onPromote?: (matchId: string, userId: string) => void;
}

// Avatar de iniciais — primeiro caractere do nome.
function PlayerAvatar({ name }: { name: string }) {
  const initial = name.charAt(0).toUpperCase();
  return (
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>{initial}</Text>
    </View>
  );
}

function PlayerRow({
  player,
  matchId,
  isOrganizer,
  isActionLoading,
  onPaymentToggle,
  onRemove,
  onPromote,
}: {
  player: IMatchPlayer;
  matchId: string;
  isOrganizer: boolean;
  isActionLoading?: boolean;
} & Pick<PlayerListProps, 'onPaymentToggle' | 'onRemove' | 'onPromote'>) {
  const isPaid = player.payment_status === PaymentStatus.PAID;
  const isWaitlist = player.position !== null;

  const handleRemove = () => {
    Alert.alert('Remover jogador?', `Remover ${player.user.name} da partida?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () => onRemove?.(matchId, player.user.id),
      },
    ]);
  };

  return (
    <View style={styles.playerRow}>
      <PlayerAvatar name={player.user.name} />

      <Text style={styles.playerName} numberOfLines={1}>
        {player.user.name}
      </Text>

      {isWaitlist && (
        <View style={styles.waitlistBadge}>
          <Text style={styles.waitlistText}>#{player.position}</Text>
        </View>
      )}

      {isOrganizer && (
        <View style={styles.orgActions}>
          <TouchableOpacity
            style={[
              styles.paymentBadge,
              isPaid ? styles.paymentPaid : styles.paymentPending,
            ]}
            onPress={() => onPaymentToggle?.(matchId, player.user.id)}
            disabled={isActionLoading}
          >
            <Text style={styles.paymentText}>
              {isPaid ? 'Pago' : 'Pendente'}
            </Text>
          </TouchableOpacity>

          {isWaitlist && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => onPromote?.(matchId, player.user.id)}
              disabled={isActionLoading}
            >
              <Text style={styles.iconButtonText}>↑</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.iconButton, styles.removeButton]}
            onPress={handleRemove}
            disabled={isActionLoading}
          >
            <Text style={styles.iconButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// Lista de jogadores confirmados e em waitlist.
// Organiza em seções com cabeçalhos.
export function PlayerList({
  players,
  matchId,
  isOrganizer,
  isActionLoading,
  onPaymentToggle,
  onRemove,
  onPromote,
}: PlayerListProps) {
  const confirmed = getConfirmedPlayers(players);
  const waitlist = getWaitlistPlayers(players);

  if (players.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.sectionHeader}>Jogadores</Text>
        <Text style={styles.emptyText}>Nenhum jogador ainda.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionHeader}>Confirmados ({confirmed.length})</Text>
      {confirmed.map((p) => (
        <PlayerRow
          key={p.id}
          player={p}
          matchId={matchId}
          isOrganizer={isOrganizer}
          isActionLoading={isActionLoading}
          onPaymentToggle={onPaymentToggle}
          onRemove={onRemove}
          onPromote={onPromote}
        />
      ))}

      {waitlist.length > 0 && (
        <>
          <Text style={[styles.sectionHeader, styles.waitlistHeader]}>
            Lista de Espera ({waitlist.length})
          </Text>
          {waitlist.map((p) => (
            <PlayerRow
              key={p.id}
              player={p}
              matchId={matchId}
              isOrganizer={isOrganizer}
              isActionLoading={isActionLoading}
              onPaymentToggle={onPaymentToggle}
              onRemove={onRemove}
              onPromote={onPromote}
            />
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    padding: 16,
    marginBottom: 8,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  waitlistHeader: {
    marginTop: 16,
    color: Colors.textSecondary,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  playerName: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  waitlistBadge: {
    backgroundColor: Colors.badgeClosedBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  waitlistText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  orgActions: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  paymentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  paymentPaid: {
    backgroundColor: Colors.badgeConfirmedBg,
  },
  paymentPending: {
    backgroundColor: Colors.badgeClosedBg,
  },
  paymentText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.badgeText,
  },
  iconButton: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: Colors.badgeClosedBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButton: {
    backgroundColor: Colors.badgeCancelledBg,
  },
  iconButtonText: {
    fontSize: 14,
    color: Colors.badgeText,
    fontWeight: '700',
  },
});
