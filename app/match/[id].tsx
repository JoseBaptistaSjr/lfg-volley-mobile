import { useEffect, useCallback, useLayoutEffect } from 'react';
import {
  View,
  ScrollView,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { extractApiError } from '../../src/utils/error';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useMatchStore } from '../../src/stores/match.store';
import { useOrganizerStore } from '../../src/stores/organizer.store';
import { useRatingStore } from '../../src/stores/rating.store';
import { useAuthStore } from '../../src/stores/auth.store';
import { MatchInfo } from '../../src/components/match/MatchInfo';
import { PlayerList } from '../../src/components/match/PlayerList';
import { OrganizerActions } from '../../src/components/match/OrganizerActions';
import { RatingSection } from '../../src/components/match/RatingSection';
import { MatchStatus } from '../../src/constants/enums';
import { isMatchPast, getActivePlayerInMatch } from '../../src/utils/match';

// Tela de detalhe da partida.
export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const {
    selectedMatch,
    players,
    isLoading,
    error,
    fetchOne,
    fetchPlayers,
    joinMatch,
    leaveMatch,
    clearSelected,
  } = useMatchStore();

  const {
    isActionLoading,
    updatePayment,
    removePlayer,
    promotePlayer,
    cancelMatch,
  } = useOrganizerStore();

  const { fetchRatings, clearRatings } = useRatingStore();

  const { user } = useAuthStore();
  const userId = user?.id ?? '';

  const navigation = useNavigation();

  useLayoutEffect(() => {
    if (selectedMatch) {
      navigation.setOptions({
        title: selectedMatch.title ?? selectedMatch.location_name ?? 'Detalhes',
      });
    }
  }, [selectedMatch, navigation]);

  const loadData = useCallback(async () => {
    if (!id) return;
    await Promise.all([fetchOne(id), fetchPlayers(id)]);
  }, [id, fetchOne, fetchPlayers]);

  // Mount: carregar partida e jogadores
  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Carregar avaliações quando players estiver populado e partida for passada
  useEffect(() => {
    if (!selectedMatch || !id) return;
    if (!isMatchPast(selectedMatch)) return;
    const activePlayer = getActivePlayerInMatch(players, userId);
    if (!activePlayer) return;
    void fetchRatings(id);
  }, [players, selectedMatch, id, userId, fetchRatings]);

  // Cleanup ao sair da tela
  useEffect(() => {
    return () => {
      clearSelected();
      clearRatings();
    };
  }, [clearSelected, clearRatings]);

  const handleJoin = () => {
    if (!id) return;
    Alert.alert(
      'Entrar na partida?',
      'Você será adicionado à lista de participantes desta partida.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Entrar',
          onPress: () => {
            void joinMatch(id)
              .then(() => {
                Alert.alert(
                  'Você entrou na partida!',
                  'Sua participação foi registrada com sucesso.',
                );
              })
              .catch((error) => {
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
    Alert.alert('Sair da partida?', 'Você perderá sua vaga.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => {
          if (!id) return;
          void leaveMatch(id)
            .then(() => {
              Alert.alert(
                'Você saiu da partida',
                'Sua saída foi registrada com sucesso.',
              );
            })
            .catch((error) => {
              Alert.alert(
                'Erro',
                extractApiError(error, 'Erro ao sair da partida'),
              );
            });
        },
      },
    ]);
  };

  if (isLoading && !selectedMatch) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error && !selectedMatch) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => void loadData()}
        >
          <Text style={styles.retryText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!selectedMatch) return null;

  const isOrganizer = selectedMatch.organizer.id === userId;
  const activePlayer = getActivePlayerInMatch(players, userId);
  const isPast = isMatchPast(selectedMatch);
  const canJoin =
    !activePlayer &&
    !isPast &&
    (selectedMatch.status === MatchStatus.OPEN ||
      selectedMatch.status === MatchStatus.CONFIRMED);
  const canLeave = !!activePlayer && !isPast;

  const showRatings =
    isPast &&
    !!activePlayer &&
    (selectedMatch.status === MatchStatus.CONFIRMED ||
      selectedMatch.status === MatchStatus.CLOSED);

  return (
    <ScrollView
      style={styles.scroll}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void loadData()}
        />
      }
    >
      <MatchInfo match={selectedMatch} />

      {/* Botão Entrar/Sair */}
      {canJoin && (
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.joinButton, isLoading && styles.buttonDisabled]}
            onPress={handleJoin}
            disabled={isLoading}
          >
            <Text style={styles.joinButtonText}>Entrar na Partida</Text>
          </TouchableOpacity>
        </View>
      )}

      {canLeave && (
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.leaveButton, isLoading && styles.buttonDisabled]}
            onPress={handleLeave}
            disabled={isLoading}
          >
            <Text style={styles.leaveButtonText}>Sair da Partida</Text>
          </TouchableOpacity>
        </View>
      )}

      <PlayerList
        players={players}
        matchId={selectedMatch.id}
        isOrganizer={isOrganizer}
        isActionLoading={isActionLoading}
        onPaymentToggle={isOrganizer ? updatePayment : undefined}
        onRemove={isOrganizer ? removePlayer : undefined}
        onPromote={isOrganizer ? promotePlayer : undefined}
      />

      {isOrganizer && (
        <OrganizerActions
          match={selectedMatch}
          onCancel={() => void cancelMatch(selectedMatch.id)}
          isLoading={isActionLoading}
        />
      )}

      {showRatings && (
        <RatingSection
          matchId={selectedMatch.id}
          players={players}
          currentUserId={userId}
        />
      )}

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#2563EB',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  actionContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  joinButton: {
    height: 48,
    borderRadius: 8,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  leaveButton: {
    height: 48,
    borderRadius: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#ef4444',
  },
  leaveButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  bottomSpacer: {
    height: 32,
  },
});
