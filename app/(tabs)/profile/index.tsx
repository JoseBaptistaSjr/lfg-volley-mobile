import { Colors } from '../../../src/constants/colors';
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../src/stores/auth.store';
import { getPlayerStats } from '../../../src/services/user.service';
import { IPlayerStats } from '../../../src/types/rating.types';
import { LEVEL_LABELS, POSITION_LABELS } from '../../../src/constants/labels';

// Formata array de posições para exibição em PT-BR.
// Ex: ['setter', 'libero'] → 'Levantador, Líbero'
function formatPositions(positions: string[] | null): string {
  if (!positions || positions.length === 0) return '—';
  return positions.map((p) => POSITION_LABELS[p] ?? p).join(', ');
}

// Formata nível para exibição em PT-BR.
function formatLevel(level: string | null): string {
  if (!level) return '—';
  return LEVEL_LABELS[level] ?? level;
}

// Tela de perfil do jogador.
// Exibe dados do store — sem chamada de rede adicional.
export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [stats, setStats] = useState<IPlayerStats | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    getPlayerStats(user.id)
      .then(setStats)
      .catch(() => {
        // Falha silenciosa — seção de stats não é exibida
      });
  }, [user?.id]);

  const handleLogout = async () => {
    Alert.alert('Sair', 'Deseja encerrar sua sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.name}>{user?.name ?? '—'}</Text>
        <Text style={styles.email}>{user?.email ?? '—'}</Text>

        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Cidade</Text>
            <Text style={styles.rowValue}>{user?.city ?? '—'}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Nível</Text>
            <Text style={styles.rowValue}>
              {formatLevel(user?.self_level ?? null)}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Posições</Text>
            <Text style={styles.rowValue}>
              {formatPositions(user?.positions ?? null)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push('/profile/edit')}
        >
          <Text style={styles.editButtonText}>Editar perfil</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.alertsButton}
          onPress={() => router.push('/alerts')}
        >
          <Text style={styles.alertsButtonText}>🔔 Meus Alertas</Text>
        </TouchableOpacity>

        {stats !== null && (
          <View style={styles.statsSection}>
            <Text style={styles.statsTitle}>Estatísticas</Text>

            <View style={styles.statsRow}>
              <Text style={styles.statsLabel}>Partidas jogadas</Text>
              <Text style={styles.statsValue}>{stats.total_matches}</Text>
            </View>

            <View style={styles.statsRow}>
              <Text style={styles.statsLabel}>Avaliações positivas</Text>
              <Text style={styles.statsValue}>
                {stats.total_ratings_received === 0
                  ? '—'
                  : `${Math.round(
                      ((stats.skill_votes.balanced + stats.skill_votes.above) /
                        stats.total_ratings_received) *
                        100,
                    )}%`}
              </Text>
            </View>

            {stats.has_cancellation_badge && (
              <Text style={styles.cancelBadge}>⚠️ Costuma cancelar</Text>
            )}
          </View>
        )}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Sair</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 32,
  },
  name: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  email: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 32,
  },
  section: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  rowLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  rowValue: {
    fontSize: 15,
    color: Colors.textPrimary,
    fontWeight: '500',
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: 16,
  },
  editButton: {
    marginTop: 32,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  alertsButton: {
    marginTop: 12,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertsButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  statsSection: {
    marginTop: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 16,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  statsLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  statsValue: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  cancelBadge: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.error,
    fontWeight: '500',
  },
  logoutButton: {
    marginTop: 12,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButtonText: {
    color: Colors.error,
    fontSize: 16,
  },
});
