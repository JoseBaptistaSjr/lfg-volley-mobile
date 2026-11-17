import { useCallback } from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  StyleSheet,
  Linking,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useMatchStore } from '../../../src/stores/match.store';
import { useAuthStore } from '../../../src/stores/auth.store';
import { useCurrentLocation } from '../../../src/hooks/useCurrentLocation';
import { MatchCard } from '../../../src/components/match/MatchCard';
import { MatchFilters } from '../../../src/components/match/MatchFilters';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { Colors } from '../../../src/constants/colors';
import { PlayerLevel } from '../../../src/constants/enums';

// Tela principal — listagem de partidas próximas com filtros e paginação.
export default function HomeScreen() {
  const router = useRouter();
  const {
    matches,
    meta,
    filters,
    isLoadingList,
    isRefreshingList,
    isLoadingMore,
    listError,
    fetchNearby,
    fetchMore,
    setFilter,
  } = useMatchStore();
  const { user } = useAuthStore();
  const location = useCurrentLocation();
  const { coordsRef, request } = location;

  // Primeira carga: pede permissão/posição e busca. Ao voltar para a aba com
  // a lista já carregada, atualiza em segundo plano (sem spinner).
  const load = useCallback(async () => {
    const coords = coordsRef.current ?? (await request());
    if (!coords) return;
    const hasData = useMatchStore.getState().matches.length > 0;
    await fetchNearby(coords, { silent: hasData });
  }, [coordsRef, request, fetchNearby]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const handleRefresh = useCallback(async () => {
    // Pull-to-refresh relê a posição — o usuário pode ter se deslocado
    const coords = await request();
    if (coords) await fetchNearby(coords, { refresh: true });
  }, [request, fetchNearby]);

  const handleEndReached = useCallback(() => {
    if (coordsRef.current) void fetchMore(coordsRef.current);
  }, [coordsRef, fetchMore]);

  const applyFilter = useCallback(
    (apply: () => void) => {
      apply();
      if (coordsRef.current) void fetchNearby(coordsRef.current);
    },
    [coordsRef, fetchNearby],
  );

  const handleLevelChange = (level: PlayerLevel | null) =>
    applyFilter(() => setFilter('level', level));
  const handleRadiusChange = (radiusKm: number) =>
    applyFilter(() => setFilter('radius_km', radiusKm));

  const listHeader = (
    <View>
      <View style={styles.homeHeader}>
        <Text style={styles.homeTitle}>Falta 1</Text>
        {user?.city ? (
          <Text style={styles.homeSubtitle}>{user.city}</Text>
        ) : null}
      </View>
      <MatchFilters
        level={filters.level}
        radiusKm={filters.radius_km}
        onLevelChange={handleLevelChange}
        onRadiusChange={handleRadiusChange}
      />
    </View>
  );

  const renderBody = () => {
    // Sem localização não há busca: explicar o motivo e oferecer a saída
    switch (location.status) {
      case 'denied':
        return (
          <EmptyState
            icon="📍"
            title="Precisamos da sua localização"
            message="Ela é usada só para encontrar partidas perto de você."
            actionLabel="Permitir localização"
            onAction={() => void load()}
          />
        );
      case 'blocked':
        return (
          <EmptyState
            icon="📍"
            title="Localização desativada"
            message="Habilite a permissão de localização nas configurações para ver partidas próximas."
            actionLabel="Abrir configurações"
            onAction={() => void Linking.openSettings()}
          />
        );
      case 'unavailable':
        return (
          <EmptyState
            icon="🛰️"
            title="Não conseguimos sua posição"
            message="Verifique se o GPS está ligado e tente novamente."
            actionLabel="Tentar novamente"
            onAction={() => void load()}
          />
        );
    }

    // Tela cheia só antes da primeira resposta; trocas de filtro mostram o
    // indicador dentro da lista, mantendo os filtros visíveis.
    if (!meta && !listError) {
      return <ActivityIndicator style={styles.fullLoader} size="large" />;
    }

    if (listError && matches.length === 0) {
      return (
        <EmptyState
          icon="⚠️"
          title="Não foi possível carregar as partidas"
          message={listError}
          actionLabel="Tentar novamente"
          onAction={() => void load()}
        />
      );
    }

    return (
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            onPress={() => router.push(`/match/${item.id}`)}
          />
        )}
        ListHeaderComponent={listHeader}
        ListFooterComponent={
          isLoadingMore || (isLoadingList && matches.length > 0) ? (
            <ActivityIndicator style={styles.footerLoader} />
          ) : undefined
        }
        ListEmptyComponent={
          isLoadingList ? (
            <ActivityIndicator style={styles.footerLoader} />
          ) : (
            <EmptyState
              icon="🏐"
              title="Nenhuma partida encontrada"
              message="Aumente o raio de busca ou crie a primeira partida da região."
              actionLabel="Criar partida"
              onAction={() => router.push('/match/create')}
            />
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshingList}
            onRefresh={() => void handleRefresh()}
          />
        }
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        contentContainerStyle={
          matches.length === 0 ? styles.emptyList : styles.list
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {renderBody()}

      {/* FAB para criar partida */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/match/create')}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Criar partida"
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  fullLoader: {
    flex: 1,
    alignSelf: 'center',
  },
  footerLoader: {
    paddingVertical: 16,
  },
  list: {
    // Espaço para o último card não ficar sob o FAB
    paddingBottom: 96,
  },
  emptyList: {
    flexGrow: 1,
  },
  homeHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: Colors.white,
  },
  homeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  homeSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  fabIcon: {
    fontSize: 28,
    color: Colors.primary,
    lineHeight: 32,
    fontWeight: '700',
  },
});
