import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { IMatch } from '../../types/match.types';
import { MatchStatus } from '../../constants/enums';
import {
  MODALITY_LABELS,
  LEVEL_LABELS,
  MATCH_STATUS_LABELS,
} from '../../constants/labels';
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
  const showStatusBadge = match.status !== MatchStatus.OPEN;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.modality}>{modality}</Text>
      </View>

      {showStatusBadge && (
        <View
          style={[
            styles.badge,
            match.status === 'CONFIRMED' && styles.badge_CONFIRMED,
            match.status === 'CANCELLED' && styles.badge_CANCELLED,
            match.status === 'CLOSED' && styles.badge_CLOSED,
          ]}
        >
          <Text style={styles.badgeText}>
            {MATCH_STATUS_LABELS[match.status] ?? match.status}
          </Text>
        </View>
      )}

      <Text style={styles.location} numberOfLines={1}>
        📍 {match.location_name}
      </Text>

      <Text style={styles.date}>{formatMatchDate(match.scheduled_at)}</Text>

      <View style={styles.footer}>
        <Text style={styles.footerItem}>
          👥 {match.confirmed_count}/{match.max_players}
        </Text>
        <Text style={styles.footerItem}>🏆 {level}</Text>
        <Text style={styles.footerItem}>💰 {cost}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
    marginRight: 8,
  },
  modality: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563EB',
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 6,
    backgroundColor: '#e5e7eb',
  },
  badge_CONFIRMED: { backgroundColor: '#d1fae5' },
  badge_CANCELLED: { backgroundColor: '#fee2e2' },
  badge_CLOSED: { backgroundColor: '#f3f4f6' },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  location: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: '#555',
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
  },
  footerItem: {
    fontSize: 13,
    color: '#666',
  },
});
