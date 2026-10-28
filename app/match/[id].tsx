import { useEffect, useLayoutEffect } from 'react';
import {
  View,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useMatchStore } from '../../src/stores/match.store';
import { useOrganizerStore } from '../../src/stores/organizer.store';
import { useRatingStore } from '../../src/stores/rating.store';
import { useAuthStore } from '../../src/stores/auth.store';
import { MatchInfo } from '../../src/components/match/MatchInfo';
import { PlayerList } from '../../src/components/match/PlayerList';
import { OrganizerActions } from '../../src/components/match/OrganizerActions';
import { ParticipationActions } from '../../src/components/match/ParticipationActions';
import { RatingSection } from '../../src/components/match/RatingSection';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors } from '../../src/constants/colors';
import { MatchStatus } from '../../src/constants/enums';
import {
  isMatchPast,
  getActivePlayerInMatch,
  canRateMatch,
} from '../../src/utils/match';

// Tela de detalhe da partida.
export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const {
    selectedMatch,
    players,
    isLoadingDetail,
    isRefreshingDetail,
    isMutating,
    detailError,
    loadDetail,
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

  // Carrega partida + jogadores ao abrir (ou ao trocar de partida via push)
  useEffect(() => {
    if (id) void loadDetail(id);
  }, [id, loadDetail]);

  const activePlayer = getActivePlayerInMatch(players, userId);
  const showRatings =
    !!selectedMatch && canRateMatch(selectedMatch, activePlayer);

  // Avaliações só são buscadas por quem pode avaliar
  useEffect(() => {
    if (id && showRatings) void fetchRatings(id);
  }, [id, showRatings, fetchRatings]);

  // Cleanup ao sair da tela
  useEffect(() => {
    return () => {
      clearSelected();
      clearRatings();
    };
  }, [clearSelected, clearRatings]);

  if (!selectedMatch) {
    if (detailError && !isLoadingDetail) {
      return (
        <EmptyState
          icon="⚠️"
          title="Não foi possível abrir a partida"
          message={detailError}
          actionLabel="Tentar novamente"
          onAction={() => void loadDetail(id)}
        />
      );
    }
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const isOrganizer = selectedMatch.organizer.id === userId;
  const isPast = isMatchPast(selectedMatch);
  const isActive =
    selectedMatch.status === MatchStatus.OPEN ||
    selectedMatch.status === MatchStatus.CONFIRMED;

  return (
    <ScrollView
      style={styles.scroll}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshingDetail}
          onRefresh={() => void loadDetail(id, { refresh: true })}
        />
      }
    >
      <MatchInfo match={selectedMatch} />

      <ParticipationActions
        match={selectedMatch}
        activePlayer={activePlayer}
        canJoin={!activePlayer && !isPast && isActive}
        canLeave={!!activePlayer && !isPast && isActive}
        isMutating={isMutating}
        onJoin={() => joinMatch(selectedMatch.id)}
        onLeave={() => leaveMatch(selectedMatch.id)}
      />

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
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  bottomSpacer: {
    height: 32,
  },
});
