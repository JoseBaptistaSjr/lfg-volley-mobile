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
import { MatchStatus } from '../../constants/enums';
import {
  MODALITY_LABELS,
  LEVEL_LABELS,
  MATCH_STATUS_LABELS,
} from '../../constants/labels';
import { Colors } from '../../constants/colors';
import { formatMatchDate } from '../../utils/date';

interface MatchInfoProps {
  match: IMatch;
}

// Exibe todas as informações públicas de uma partida.
// Hero com fundo navy no topo; Pix key e WhatsApp só renderizam se não forem null.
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
    if (match.location_url) void Linking.openURL(match.location_url);
  };

  const handleOpenWhatsApp = () => {
    if (match.whatsapp_group_url)
      void Linking.openURL(match.whatsapp_group_url);
  };

  return (
    <View style={styles.wrapper}>
      {/* Hero — fundo navy */}
      <View style={styles.hero}>
        <View style={styles.heroHeader}>
          <Text style={styles.heroTitle} numberOfLines={2}>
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

        <View style={styles.heroMeta}>
          <Text style={styles.heroMetaText}>📍 {match.location_name}</Text>
          <Text style={styles.heroMetaText}>
            🗓 {formatMatchDate(match.scheduled_at)}
          </Text>
        </View>
      </View>

      {/* Corpo — fundo branco */}
      <View style={styles.body}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Jogadores</Text>
            <Text style={styles.infoValue}>
              {match.confirmed_count}/{match.max_players}
            </Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Nível</Text>
            <Text style={styles.infoValue}>{level}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Custo</Text>
            <Text style={styles.infoValue}>{cost}</Text>
          </View>
        </View>

        {match.location_address ? (
          <View style={styles.addressRow}>
            <Text style={styles.addressText}>{match.location_address}</Text>
            {match.location_url && (
              <TouchableOpacity onPress={handleOpenMaps}>
                <Text style={styles.mapsLink}>Ver no Maps</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}

        {match.pix_key !== null && (
          <View style={styles.sensitiveRow}>
            <View style={styles.sensitiveContent}>
              <Text style={styles.sensitiveLabel}>Chave Pix</Text>
              <Text style={styles.sensitiveValue}>{match.pix_key}</Text>
            </View>
            <TouchableOpacity
              style={styles.copyButton}
              onPress={() => void handleCopyPix()}
            >
              <Text style={styles.copyButtonText}>Copiar</Text>
            </TouchableOpacity>
          </View>
        )}

        {match.whatsapp_group_url !== null && (
          <TouchableOpacity
            style={styles.whatsappButton}
            onPress={handleOpenWhatsApp}
          >
            <Text style={styles.whatsappButtonText}>
              💬 Abrir grupo do WhatsApp
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  hero: {
    backgroundColor: Colors.primary,
    padding: 20,
    paddingTop: 24,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.white,
    flex: 1,
    marginRight: 10,
    letterSpacing: 0.3,
  },
  modalityBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  modalityText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginBottom: 10,
  },
  statusConfirmed: { backgroundColor: 'rgba(74,222,128,0.3)' },
  statusCancelled: { backgroundColor: 'rgba(248,113,113,0.3)' },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: 0.5,
  },
  heroMeta: {
    gap: 4,
  },
  heroMetaText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  body: {
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoDivider: {
    width: 1,
    backgroundColor: Colors.borderLight,
  },
  infoLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'center',
  },
  addressRow: {
    marginBottom: 12,
  },
  addressText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  mapsLink: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  sensitiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.accent,
  },
  sensitiveContent: {
    flex: 1,
  },
  sensitiveLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  sensitiveValue: {
    fontSize: 15,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  copyButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.primary,
  },
  copyButtonText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  whatsappButton: {
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: Colors.successBg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.successBorder,
  },
  whatsappButtonText: {
    fontSize: 15,
    color: Colors.successText,
    fontWeight: '700',
  },
});
