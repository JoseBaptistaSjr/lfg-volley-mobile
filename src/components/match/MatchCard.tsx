import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { IMatch } from '../../types/match.types';
import { MatchStatus } from '../../constants/enums';
import {
  MODALITY_LABELS,
  LEVEL_LABELS,
  MATCH_STATUS_LABELS,
} from '../../constants/labels';
import { Colors } from '../../constants/colors';
import { formatMatchDate } from '../../utils/date';

interface MatchCardProps {
  match: IMatch;
  onPress: () => void;
}

// Card de partida para uso em FlatList.
// Componente puro — apenas apresentação, sem lógica de negócio.
export function MatchCard({ match, onPress }: MatchCardProps) {
  const title = match.title ?? match.location_name;
  const modality = MODALITY_LABELS[match.modality] ?? match.modality;
  const level = match.level_filter
    ? LEVEL_LABELS[match.level_filter]
    : 'Todos os níveis';
  const cost = match.cost_per_player
    ? `R$ ${match.cost_per_player.toFixed(2)}`
    : 'Gratuita';
  const isFull = match.confirmed_count >= match.max_players;
  const showStatusBadge = match.status !== MatchStatus.OPEN;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* Borda lateral ouro — identidade visual */}
      <View style={styles.accentBar} />

      <View style={styles.content}>
        {/* Cabeçalho: título + badge de modalidade */}
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <View style={styles.modalityBadge}>
            <Text style={styles.modalityText}>{modality}</Text>
          </View>
        </View>

        {/* Badge de status (apenas quando não OPEN) */}
        {showStatusBadge && (
          <View
            style={[
              styles.statusBadge,
              match.status === MatchStatus.CONFIRMED && styles.statusConfirmed,
              match.status === MatchStatus.CANCELLED && styles.statusCancelled,
              match.status === MatchStatus.CLOSED && styles.statusClosed,
            ]}
          >
            <Text style={styles.statusText}>
              {MATCH_STATUS_LABELS[match.status] ?? match.status}
            </Text>
          </View>
        )}

        {/* Local e data */}
        <Text style={styles.location} numberOfLines={1}>
          📍 {match.location_name}
        </Text>
        <Text style={styles.date}>{formatMatchDate(match.scheduled_at)}</Text>

        {/* Rodapé: vagas, nível, custo */}
        <View style={styles.footer}>
          <View style={[styles.vagasBadge, isFull && styles.vagasFull]}>
            <Text style={[styles.vagasText, isFull && styles.vagasTextFull]}>
              👥 {match.confirmed_count}/{match.max_players}
              {isFull ? ' · Lotada' : ''}
            </Text>
          </View>
          <Text style={styles.footerItem}>🏆 {level}</Text>
          <Text style={styles.footerItem}>💰 {cost}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    overflow: 'hidden',
  },
  accentBar: {
    width: 5,
    backgroundColor: Colors.accent,
  },
  content: {
    flex: 1,
    padding: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
    flex: 1,
    marginRight: 8,
  },
  modalityBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
  },
  modalityText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 6,
    backgroundColor: Colors.borderLight,
  },
  statusConfirmed: { backgroundColor: Colors.badgeConfirmedBg },
  statusCancelled: { backgroundColor: Colors.badgeCancelledBg },
  statusClosed: { backgroundColor: Colors.badgeClosedBg },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.badgeText,
  },
  location: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  date: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 10,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  vagasBadge: {
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  vagasFull: {
    backgroundColor: Colors.badgeCancelledBg,
  },
  vagasText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  vagasTextFull: {
    color: Colors.danger,
  },
  footerItem: {
    fontSize: 12,
    color: Colors.textMuted,
  },
});
