import { Colors } from '../../../src/constants/colors';
import { useState, useCallback, useRef } from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  Linking,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { useRouter, useFocusEffect } from 'expo-router';
import { useMatchStore } from '../../../src/stores/match.store';
import { useAuthStore } from '../../../src/stores/auth.store';
import { MatchCard } from '../../../src/components/match/MatchCard';
import { EmptyState } from '../../../src/components/ui/EmptyState';
import { ChipSelect } from '../../../src/components/ui/ChipSelect';
import { PlayerLevel } from '../../../src/constants/enums';
import { LEVEL_LABELS } from '../../../src/constants/labels';

const LEVEL_OPTIONS = [
  { label: 'Todos', value: '' },
  ...Object.entries(LEVEL_LABELS).map(([value, label]) => ({ label, value })),
];

const RADIUS_OPTIONS = [5, 10, 15, 25, 50].map((km) => ({
  label: `${km}km`,
  value: String(km),
}));

// Tela principal — listagem de partidas próximas com filtros e paginação.
export default function HomeScreen() {
  const router = useRouter();
  const {
    matches,
    meta,
    isLoading,
    error,
    filters,
    fetchNearby,
    fetchMore,
    setFilter,
  } = useMatchStore();
  const { user } = useAuthStore();

  const [locationDenied, setLocationDenied] = useState(false);
  const locationRef = useRef<{ latitude: number; longitude: number } | null>(
    null,
  );

  const loadWithLocation = useCallback(async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();

      if (status !== 'granted') {
        const { status: newStatus, canAskAgain } =
          await Location.requestForegroundPermissionsAsync();

        if (newStatus !== 'granted') {
          if (!canAskAgain) setLocationDenied(true);
          return;
        }
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coords = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };

      locationRef.current = coords;
      await fetchNearby(coords.latitude, coords.longitude);
    } catch {
      Alert.alert('Localização', 'Não foi possível obter sua localização.');
    }
  }, [fetchNearby]);

  // Recarregar ao focar na tab
  useFocusEffect(
    useCallback(() => {
      loadWithLocation();
    }, [loadWithLocation]),
  );

  const handleRefresh = useCallback(async () => {
    if (locationRef.current) {
      await fetchNearby(
        locationRef.current.latitude,
        locationRef.current.longitude,
      );
    } else {
      await loadWithLocation();
    }
  }, [fetchNearby, loadWithLocation]);

  const handleEndReached = useCallback(() => {
    if (!meta || isLoading || meta.page * meta.limit >= meta.total) return;
    if (locationRef.current) {
      void fetchMore(
        locationRef.current.latitude,
        locationRef.current.longitude,
      );
    }
  }, [meta, isLoading, fetchMore]);

  const handleLevelChange = useCallback(
    (value: string) => {
      const level = value === '' ? null : (value as PlayerLevel);
      setFilter('level', level);
      if (locationRef.current) {
        void fetchNearby(
          locationRef.current.latitude,
          locationRef.current.longitude,
        );
      }
    },
    [setFilter, fetchNearby],
  );

  const handleRadiusChange = useCallback(
    (value: string) => {
      setFilter('radius_km', parseInt(value, 10));
      if (locationRef.current) {
        void fetchNearby(
          locationRef.current.latitude,
          locationRef.current.longitude,
        );
      }
    },
    [setFilter, fetchNearby],
  );

  if (locationDenied) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Permissão de localização negada. Habilite nas configurações para ver
          partidas próximas.
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => void Linking.openSettings()}
        >
          <Text style={styles.buttonText}>Abrir Configurações</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const listHeader = (
    <View>
      <View style={styles.homeHeader}>
        <Text style={styles.homeTitle}>Falta 1</Text>
        {user?.city ? (
          <Text style={styles.homeSubtitle}>{user.city}</Text>
        ) : null}
      </View>

      <View style={styles.filtersContainer}>
        <Text style={styles.filterLabel}>Nível</Text>
        <ChipSelect
          options={LEVEL_OPTIONS}
          selected={filters.level ? [filters.level] : ['']}
          onToggle={handleLevelChange}
        />
        <Text style={[styles.filterLabel, styles.filterLabelSpacing]}>
          Raio
        </Text>
        <ChipSelect
          options={RADIUS_OPTIONS}
          selected={[String(filters.radius_km)]}
          onToggle={handleRadiusChange}
        />
      </View>
    </View>
  );

  const listFooter =
    isLoading && matches.length > 0 ? (
      <ActivityIndicator style={styles.footerLoader} />
    ) : null;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {isLoading && matches.length === 0 ? (
        <ActivityIndicator style={styles.fullLoader} size="large" />
      ) : error && matches.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => void loadWithLocation()}
          >
            <Text style={styles.buttonText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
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
          ListFooterComponent={listFooter}
          ListEmptyComponent={
            !isLoading ? (
              <EmptyState
                icon="🏐"
                title="Nenhuma partida encontrada"
                message="Tente aumentar o raio de busca ou volte mais tarde."
              />
            ) : null
          }
          refreshControl={
            <RefreshControl
              refreshing={isLoading && matches.length === 0}
              onRefresh={() => void handleRefresh()}
            />
          }
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          contentContainerStyle={
            matches.length === 0 ? styles.emptyList : undefined
          }
        />
      )}

      {/* FAB para criar partida */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/match/create')}
        activeOpacity={0.85}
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  fullLoader: {
    flex: 1,
    alignSelf: 'center',
  },
  footerLoader: {
    paddingVertical: 16,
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
  filtersContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 4,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  filterLabelSpacing: {
    marginTop: 12,
  },
  errorText: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    height: 44,
    paddingHorizontal: 24,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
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
