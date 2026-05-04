import { Colors } from '../../../src/constants/colors';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useAuthStore } from '../../../src/stores/auth.store';
import { LEVEL_LABELS, POSITION_LABELS } from '../../../src/constants/labels';

// Formata array de posições para exibição em PT-BR.
// Ex: ['setter', 'libero'] → 'Levantador, Líbero'
function formatPositions(positions: string[] | null): string {
  if (!positions || positions.length === 0) return '—';
  return positions
    .map((p) => POSITION_LABELS[p] ?? p)
    .join(', ');
}

// Formata nível para exibição em PT-BR.
function formatLevel(level: string | null): string {
  if (!level) return '—';
  return LEVEL_LABELS[level] ?? level;
}

// Tela de perfil do jogador.
// Exibe dados do store — sem chamada de rede adicional.
export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  const handleEditProfile = () => {
    Alert.alert('Em breve', 'Edição de perfil estará disponível em breve.');
  };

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

      <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
        <Text style={styles.editButtonText}>Editar perfil</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Sair</Text>
      </TouchableOpacity>
    </ScrollView>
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
