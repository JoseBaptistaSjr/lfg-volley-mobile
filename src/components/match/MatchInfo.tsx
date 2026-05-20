import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Linking,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { IMatch } from '../../types/match.types';
import { Colors } from '../../constants/colors';
import { MatchStatus } from '../../constants/enums';
import {
  MODALITY_LABELS,
  LEVEL_LABELS,
  MATCH_STATUS_LABELS,
} from '../../constants/labels';
import { formatMatchDate } from '../../utils/date';

interface MatchInfoProps {
  match: IMatch;
}

// Exibe todas as informações públicas de uma partida.
// Pix key e WhatsApp só renderizam se não forem null (backend filtra por permissão).
export function MatchInfo({ match }: MatchInfoProps) {
  const modality = MODALITY_LABELS[match.modality] ?? match.modality;
  const level = match.level_filter
    ? LEVEL_LABELS[match.level_filter]
    : 'Todos os níveis';
  const cost = match.cost_per_player
    ? `R$ ${match.cost_per_player.toFixed(2)}`
    : 'Gratuita';
  const showStatusBadge = match.status !== MatchStatus.OPEN;

  const handleCopyPix = async () => {
    if (!match.pix_key) return;
    await Clipboard.setStringAsync(match.pix_key);
    Alert.alert('Copiado', 'Chave Pix copiada para a área de transferência.');
  };

  const handleOpenMaps = () => {
    if (match.location_url) {
      void Linking.openURL(match.location_url);
    }
  };

  const handleOpenWhatsApp = () => {
    if (match.whatsapp_group_url) {
      void Linking.openURL(match.whatsapp_group_url);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {match.title ?? match.location_name}
        </Text>
        <View style={styles.modalityBadge}>
          <Text style={styles.modalityText}>{modality}</Text>
        </View>
      </View>

      {showStatusBadge && (
        <View
          style={[
            styles.statusBadge,
            match.status === MatchStatus.CANCELLED && styles.statusCancelled,
            match.status === MatchStatus.CONFIRMED && styles.statusConfirmed,
          ]}
        >
          <Text style={styles.statusText}>
            {MATCH_STATUS_LABELS[match.status] ?? match.status}
          </Text>
        </View>
      )}

      <View style={styles.row}>
        <Text style={styles.icon}>📍</Text>
        <View style={styles.rowContent}>
          <Text style={styles.locationName}>{match.location_name}</Text>
          <Text style={styles.locationAddress}>{match.location_address}</Text>
          {match.location_url && (
            <TouchableOpacity onPress={handleOpenMaps}>
              <Text style={styles.link}>Ver no Maps</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.row}>
        <Text style={styles.icon}>🗓</Text>
        <Text style={styles.infoText}>
          {formatMatchDate(match.scheduled_at)}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.icon}>👥</Text>
        <Text style={styles.infoText}>
          {match.confirmed_count}/{match.max_players} jogadores · {level}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.icon}>💰</Text>
        <Text style={styles.infoText}>{cost}</Text>
      </View>

      {match.pix_key !== null && (
        <View style={styles.sensitiveRow}>
          <View style={styles.sensitiveContent}>
            <Text style={styles.sensitiveLabel}>Chave Pix</Text>
            <Text style={styles.sensitiveValue}>{match.pix_key}</Text>
          </View>
          <TouchableOpacity style={styles.actionButton} onPress={() => void handleCopyPix()}>
            <Text style={styles.actionButtonText}>Copiar</Text>
          </TouchableOpacity>
        </View>
      )}

      {match.whatsapp_group_url !== null && (
        <TouchableOpacity
          style={styles.whatsappButton}
          onPress={handleOpenWhatsApp}
        >
          <Text style={styles.whatsappButtonText}>💬 Abrir grupo do WhatsApp</Text>
        </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: 8,
  },
  modalityBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  modalityText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#e5e7eb',
    marginBottom: 12,
  },
  statusConfirmed: { backgroundColor: '#d1fae5' },
  statusCancelled: { backgroundColor: '#fee2e2' },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  rowContent: {
    flex: 1,
  },
  icon: {
    fontSize: 16,
    marginTop: 1,
  },
  infoText: {
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
  },
  locationName: {
    fontSize: 15,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  locationAddress: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  link: {
    fontSize: 13,
    color: Colors.primary,
    marginTop: 4,
    textDecorationLine: 'underline',
  },
  sensitiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    gap: 12,
  },
  sensitiveContent: {
    flex: 1,
  },
  sensitiveLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  sensitiveValue: {
    fontSize: 15,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  actionButtonText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  whatsappButton: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
  },
  whatsappButtonText: {
    fontSize: 15,
    color: '#166534',
    fontWeight: '600',
  },
});
