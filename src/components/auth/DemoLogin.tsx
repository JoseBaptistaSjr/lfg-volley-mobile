import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../ui/EmptyState';
import { Colors } from '../../constants/colors';
import { BASE_URL } from '../../constants/api';
import { LEVEL_LABELS } from '../../constants/labels';
import { IDemoUser, listDemoUsers } from '../../services/demo.service';
import { useAuthStore } from '../../stores/auth.store';
import { extractApiError } from '../../utils/error';

// Tela de login do modo demo: escolher um dos jogadores do seed.
export function DemoLogin() {
  const demoLogin = useAuthStore((state) => state.demoLogin);
  const [users, setUsers] = useState<IDemoUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Incrementar refaz a busca (botão "Tentar novamente")
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    listDemoUsers()
      .then((list) => {
        if (active) setUsers(list);
      })
      .catch((e: unknown) => {
        if (active) setError(extractApiError(e, 'Erro ao buscar os jogadores'));
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = () => {
    setError(null);
    setUsers(null);
    setAttempt((n) => n + 1);
  };

  if (error) {
    return (
      <EmptyState
        icon="⚠️"
        title="API de demonstração indisponível"
        message={`${error}\n\nConfira se a API está rodando em ${BASE_URL}`}
        actionLabel="Tentar novamente"
        onAction={retry}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.title}>🏐 FALTA 1</Text>
        <Text style={styles.subtitle}>
          Modo demo: escolha um jogador para entrar
        </Text>
      </View>

      {users === null ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(user) => user.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.row}
              onPress={() => void demoLogin(item.id)}
              accessibilityRole="button"
            >
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.level}>{LEVEL_LABELS[item.self_level]}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 24,
    backgroundColor: Colors.primary,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.accent,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.white,
    marginTop: 4,
  },
  loader: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  level: {
    fontSize: 13,
    color: Colors.textMuted,
  },
});
