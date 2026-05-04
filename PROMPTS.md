## Contexto

Etapas 11A concluída. O projeto Expo está configurado com:
- Todos os types criados (common, match, rating, alert)
- Todos os services criados (match, match-player, rating, alert, notification)
- src/constants/enums.ts com todos os 8 enums
- src/constants/labels.ts com LEVEL_LABELS e POSITION_LABELS (Etapa 03)
- src/components/ui/ChipSelect.tsx com props { options, selected, onToggle }
- src/stores/auth.store.ts com useAuthStore
- src/app/_layout.tsx com <Stack.Screen name="match" /> registrado
- src/app/match/create.tsx placeholder (Etapa 01)
- src/app/(tabs)/home/index.tsx placeholder (Etapa 01)
- src/app/(auth)/forgot-password.tsx importando resetPassword de auth.service

Branch de trabalho: feat/etapa-11b-home-create
(criar a partir da main antes de começar)

## Objetivo

Implementar Home (listagem com filtros, paginação, pull-to-refresh),
tela de Criar Partida, store de matches, componentes MatchCard e EmptyState,
constantes e utilitários de data.

## Restrições

### Git
- Primeiro passo obrigatório: criar e fazer checkout de feat/etapa-11b-home-create
  a partir da main. Não fazer push, merge, rebase nem operação remota.

### Limpeza de dead code — ATENÇÃO
A task original pede remoção de getSession E resetPassword do auth.service.ts.
NÃO remover resetPassword — ela é importada e usada em src/app/(auth)/forgot-password.tsx.
Remover getSession APENAS (não é chamada por nenhum componente ou store —
o store chama supabase.auth.getSession() diretamente).

### Limites de linhas
- src/app/match/create.tsx: certamente ultrapassa 200 linhas. Extrair
  INCONDICIONALMENTE os subcomponentes abaixo (não aguardar o limite):
  - src/components/match/LocationFields.tsx — campos de local, lat/lng, link Maps
  - src/components/match/DateTimeFields.tsx — campos de data/hora e prazo
  Demais campos ficam em create.tsx.
- src/components/match/MatchCard.tsx: se ultrapassar 200 linhas, extrair.
  Dado o conteúdo previsto, provavelmente não ultrapassa.

### Store de matches
- A store NÃO armazena localização — componente passa lat/lng em cada chamada.
- setFilter NÃO chama fetchNearby automaticamente — componente controla.
- fetchMore guard duplo: store verifica internamente + componente verifica
  no onEndReached antes de chamar. Ambos necessários.
- Todas as actions com try/catch: isLoading = true antes, isLoading = false
  + error = message no catch. isLoading = false sempre no finally.

### DateTimePicker — comportamento por plataforma
- iOS: picker renderiza inline, onChange chamado a cada mudança.
  Usar estado show para controlar visibilidade.
- Android: picker mostra dialog e fecha automaticamente após seleção.
  onChange recebe o valor final e fecha o dialog.
- Implementar com estado local show + Platform.OS para diferenciar.

### Erro do backend
- Acessar mensagem: (error as { response?: { data?: { message?: string } } })
  .response?.data?.message ?? 'Erro inesperado'
- Importar AxiosError de axios para tipagem mais precisa, mas o cast simples
  é aceitável para manter o arquivo dentro do limite de linhas.

### Permissão de localização
- Home: pedir permissão no mount. Se negada e !canAskAgain → botão
  "Abrir Configurações" com Linking.openSettings().
- create.tsx: chamar Location.getCurrentPositionAsync() no mount para
  preencher lat/lng. Verificar permissão antes de chamar (pode já estar
  concedida pelo Home). Se não concedida → requestForegroundPermissionsAsync.

### Código
- Proibido console.log — usar `__DEV__ && console.warn`.
- Proibido inline styles — StyleSheet.create.
- Proibido chamadas diretas a services em componentes com estado
  (componente → store → service). Exceção: create.tsx chama
  matchService.create diretamente pois é operação única sem estado global.
- Sem testes — não obrigatório na v1 do mobile.

## Dependências a instalar

```bash
npx expo install expo-location
npx expo install @react-native-community/datetimepicker
```

Adicionar ao app.json dentro de "expo.plugins" (criar array se não existir):
```json
"expo-location"
```

## Output esperado

### 1. Branch
feat/etapa-11b-home-create

### 2. Remover `getSession` de `src/services/auth.service.ts`
Localizar e remover a função exportada `getSession`. Verificar que nada
mais importa getSession antes de remover. NÃO remover resetPassword.

### 3. Atualizar `src/constants/labels.ts`
Adicionar ao arquivo existente (não remover LEVEL_LABELS e POSITION_LABELS):
```typescript
// Mapeamento de modalidade para exibição
export const MODALITY_LABELS: Record<string, string> = {
  V2: '2x2',
  V3: '3x3',
  V4: '4x4',
  V6: '6x6',
};

// Mapeamento de status da partida para exibição
export const MATCH_STATUS_LABELS: Record<string, string> = {
  OPEN: 'Aberta',
  CONFIRMED: 'Confirmada',
  CLOSED: 'Encerrada',
  CANCELLED: 'Cancelada',
};

// Número mínimo de jogadores por modalidade (total, ambos os times).
// Espelha MODALITY_MIN_PLAYERS do backend (matches.service.ts).
export const MODALITY_MIN_PLAYERS: Record<string, number> = {
  V2: 4,
  V3: 6,
  V4: 8,
  V6: 12,
};
```

### 4. `src/utils/date.ts`
```typescript
// Utilitários de formatação de datas para exibição no app.

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const timeFormatter = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

// Formata data ISO para exibição amigável.
// Ex: "2025-12-20T10:00:00Z" → "Qui, 20 Dez · 10:00"
export function formatMatchDate(isoString: string): string {
  const date = new Date(isoString);
  const datePart = dateFormatter.format(date);
  const timePart = timeFormatter.format(date);

  // Capitalizar primeira letra e remover ponto do dia da semana abreviado
  const formattedDate = datePart
    .replace(/^\w/, (c) => c.toUpperCase())
    .replace(/\.$/, '');

  return `${formattedDate} · ${timePart}`;
}
```

### 5. `src/stores/match.store.ts`
```typescript
import { create } from 'zustand';
import { IMatch } from '../types/match.types';
import { PlayerLevel } from '../constants/enums';
import * as matchService from '../services/match.service';

interface MatchFilters {
  radius_km: number;
  level: PlayerLevel | null;
}

interface MatchMeta {
  page: number;
  limit: number;
  total: number;
}

// Estado de partidas da aplicação.
// A localização NÃO é armazenada — componente passa lat/lng em cada chamada.
// Sem persist middleware na v1.
interface MatchState {
  matches: IMatch[];
  meta: MatchMeta | null;
  selectedMatch: IMatch | null;
  isLoading: boolean;
  error: string | null;
  filters: MatchFilters;

  // Busca partidas próximas com filtros atuais, página 1 (REPLACE)
  fetchNearby: (latitude: number, longitude: number) => Promise<void>;
  // Busca próxima página e APPENDA ao array existente
  fetchMore: (latitude: number, longitude: number) => Promise<void>;
  // Busca e armazena uma partida pelo id
  fetchOne: (matchId: string) => Promise<void>;
  // Limpa partida selecionada
  clearSelected: () => void;
  // Atualiza um filtro. NÃO dispara fetchNearby — componente é responsável
  setFilter: <K extends keyof MatchFilters>(
    key: K,
    value: MatchFilters[K],
  ) => void;
  // Restaura filtros para valores padrão
  resetFilters: () => void;
}

const DEFAULT_FILTERS: MatchFilters = {
  radius_km: 10,
  level: null,
};

export const useMatchStore = create<MatchState>((set, get) => ({
  matches: [],
  meta: null,
  selectedMatch: null,
  isLoading: false,
  error: null,
  filters: { ...DEFAULT_FILTERS },

  fetchNearby: async (latitude, longitude) => {
    set({ isLoading: true, error: null });

    try {
      const { filters } = get();
      const result = await matchService.findNearby({
        latitude,
        longitude,
        radius_km: filters.radius_km,
        ...(filters.level ? { level: filters.level } : {}),
        page: 1,
      });

      // REPLACE: substituir lista completa (nova busca ou filtro alterado)
      set({ matches: result.data, meta: result.meta });
    } catch (error) {
      const message =
        (error as { message?: string }).message ?? 'Erro ao buscar partidas';
      set({ error: message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchMore: async (latitude, longitude) => {
    const { isLoading, meta, matches, filters } = get();

    // Guard: sem mais páginas, já carregando, ou sem meta
    if (!meta || isLoading || meta.page * meta.limit >= meta.total) return;

    set({ isLoading: true, error: null });

    try {
      const result = await matchService.findNearby({
        latitude,
        longitude,
        radius_km: filters.radius_km,
        ...(filters.level ? { level: filters.level } : {}),
        page: meta.page + 1,
      });

      // APPEND: adicionar ao array existente
      set({
        matches: [...matches, ...result.data],
        meta: result.meta,
      });
    } catch (error) {
      const message =
        (error as { message?: string }).message ?? 'Erro ao carregar mais';
      set({ error: message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchOne: async (matchId) => {
    set({ isLoading: true, error: null });

    try {
      const match = await matchService.findOne(matchId);
      set({ selectedMatch: match });
    } catch (error) {
      const message =
        (error as { message?: string }).message ?? 'Erro ao buscar partida';
      set({ error: message });
    } finally {
      set({ isLoading: false });
    }
  },

  clearSelected: () => set({ selectedMatch: null }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),
}));
```

### 6. `src/components/ui/EmptyState.tsx`
```typescript
import { View, Text, StyleSheet } from 'react-native';

interface EmptyStateProps {
  icon?: string;
  title: string;
  message?: string;
}

// Componente genérico de estado vazio para listas.
// Reutilizável em Home, Minhas Partidas, Alertas, etc.
export function EmptyState({ icon, title, message }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  },
});
```

### 7. `src/components/match/MatchCard.tsx`
```typescript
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
        <View style={[styles.badge, styles[`badge_${match.status}`] ?? {}]}>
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
```

### 8. `src/app/(tabs)/_layout.tsx` — atualizar com ícones
```typescript
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Layout das tabs principais com ícones Ionicons.
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563EB',
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Início',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="my-matches"
        options={{
          title: 'Minhas Partidas',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? 'calendar' : 'calendar-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
```

### 9. `src/app/match/_layout.tsx`
Verificar se existe. Se não existir, criar:
```typescript
import { Stack } from 'expo-router';

// Layout do grupo match com header habilitado para telas de criação e detalhe.
export default function MatchLayout() {
  return (
    <Stack>
      <Stack.Screen name="create" options={{ title: 'Criar Partida' }} />
      <Stack.Screen name="[id]" options={{ title: 'Detalhes' }} />
    </Stack>
  );
}
```
Nota: com este layout local, remover o `headerShown: false` do
`<Stack.Screen name="match" />` no root `_layout.tsx` se estiver presente —
o layout local define os headers de cada tela internamente.

### 10. `src/app/(tabs)/home/index.tsx`
Substituir o placeholder da Etapa 01:
```typescript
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
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useMatchStore } from '../../../stores/match.store';
import { MatchCard } from '../../../components/match/MatchCard';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ChipSelect } from '../../../components/ui/ChipSelect';
import { PlayerLevel } from '../../../constants/enums';
import { LEVEL_LABELS } from '../../../constants/labels';
import { useFocusEffect } from 'expo-router';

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

  const [locationDenied, setLocationDenied] = useState(false);
  const locationRef = useRef<{ latitude: number; longitude: number } | null>(
    null,
  );

  const loadWithLocation = useCallback(async () => {
    try {
      const { status, canAskAgain } =
        await Location.getForegroundPermissionsAsync();

      if (status !== 'granted') {
        const { status: newStatus, canAskAgain: stillCanAsk } =
          await Location.requestForegroundPermissionsAsync();

        if (newStatus !== 'granted') {
          if (!stillCanAsk) setLocationDenied(true);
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
      await fetchNearby(locationRef.current.latitude, locationRef.current.longitude);
    } else {
      await loadWithLocation();
    }
  }, [fetchNearby, loadWithLocation]);

  const handleEndReached = useCallback(() => {
    if (!meta || isLoading || meta.page * meta.limit >= meta.total) return;
    if (locationRef.current) {
      void fetchMore(locationRef.current.latitude, locationRef.current.longitude);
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
  );

  const listFooter =
    isLoading && matches.length > 0 ? (
      <ActivityIndicator style={styles.footerLoader} />
    ) : null;

  return (
    <View style={styles.container}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  filtersContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#fff',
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
    backgroundColor: '#2563EB',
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
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  fabIcon: {
    fontSize: 28,
    color: '#fff',
    lineHeight: 32,
  },
});
```

### 11. `src/components/match/LocationFields.tsx`
Subcomponente extraído de create.tsx:
```typescript
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

interface LocationFieldsProps {
  locationName: string;
  locationAddress: string;
  locationUrl: string;
  latitude: string;
  longitude: string;
  isLoadingLocation: boolean;
  onChangeLocationName: (v: string) => void;
  onChangeLocationAddress: (v: string) => void;
  onChangeLocationUrl: (v: string) => void;
  onUseCurrentLocation: () => void;
  disabled?: boolean;
}

// Campos de localização para o formulário de criação de partida.
export function LocationFields({
  locationName,
  locationAddress,
  locationUrl,
  latitude,
  longitude,
  isLoadingLocation,
  onChangeLocationName,
  onChangeLocationAddress,
  onChangeLocationUrl,
  onUseCurrentLocation,
  disabled,
}: LocationFieldsProps) {
  return (
    <View>
      <Text style={styles.label}>Nome do local *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Quadra do SESC"
        value={locationName}
        onChangeText={onChangeLocationName}
        editable={!disabled}
      />

      <Text style={styles.label}>Endereço *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Av. Paulista, 100 - São Paulo"
        value={locationAddress}
        onChangeText={onChangeLocationAddress}
        editable={!disabled}
      />

      <Text style={styles.label}>Link Google Maps (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="https://maps.app.goo.gl/..."
        value={locationUrl}
        onChangeText={onChangeLocationUrl}
        keyboardType="url"
        autoCapitalize="none"
        editable={!disabled}
      />

      <View style={styles.coordsRow}>
        <Text style={styles.coordsText}>
          {latitude && longitude
            ? `📍 ${parseFloat(latitude).toFixed(5)}, ${parseFloat(longitude).toFixed(5)}`
            : '📍 Localização não obtida'}
        </Text>
        <TouchableOpacity
          style={styles.locationButton}
          onPress={onUseCurrentLocation}
          disabled={isLoadingLocation || disabled}
        >
          <Text style={styles.locationButtonText}>
            {isLoadingLocation ? 'Obtendo...' : 'Usar minha localização'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  coordsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    flexWrap: 'wrap',
    gap: 8,
  },
  coordsText: {
    fontSize: 13,
    color: '#666',
    flex: 1,
  },
  locationButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2563EB',
  },
  locationButtonText: {
    fontSize: 13,
    color: '#2563EB',
    fontWeight: '500',
  },
});
```

### 12. `src/components/match/DateTimeFields.tsx`
```typescript
import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { formatMatchDate } from '../../utils/date';

interface DateTimeFieldsProps {
  scheduledAt: Date;
  confirmationDeadline: Date;
  onChangeScheduledAt: (date: Date) => void;
  onChangeConfirmationDeadline: (date: Date) => void;
  disabled?: boolean;
}

// Campos de data/hora para o formulário de criação de partida.
// Trata diferença de comportamento entre iOS (inline) e Android (dialog).
export function DateTimeFields({
  scheduledAt,
  confirmationDeadline,
  onChangeScheduledAt,
  onChangeConfirmationDeadline,
  disabled,
}: DateTimeFieldsProps) {
  const [showScheduledDate, setShowScheduledDate] = useState(false);
  const [showScheduledTime, setShowScheduledTime] = useState(false);
  const [showDeadlineDate, setShowDeadlineDate] = useState(false);
  const [showDeadlineTime, setShowDeadlineTime] = useState(false);

  const handleScheduledDate = (_: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowScheduledDate(false);
    if (date) {
      const updated = new Date(scheduledAt);
      updated.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      onChangeScheduledAt(updated);
      if (Platform.OS === 'android') setShowScheduledTime(true);
    }
  };

  const handleScheduledTime = (_: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowScheduledTime(false);
    if (date) {
      const updated = new Date(scheduledAt);
      updated.setHours(date.getHours(), date.getMinutes());
      onChangeScheduledAt(updated);
    }
  };

  const handleDeadlineDate = (_: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowDeadlineDate(false);
    if (date) {
      const updated = new Date(confirmationDeadline);
      updated.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      onChangeConfirmationDeadline(updated);
      if (Platform.OS === 'android') setShowDeadlineTime(true);
    }
  };

  const handleDeadlineTime = (_: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowDeadlineTime(false);
    if (date) {
      const updated = new Date(confirmationDeadline);
      updated.setHours(date.getHours(), date.getMinutes());
      onChangeConfirmationDeadline(updated);
    }
  };

  return (
    <View>
      <Text style={styles.label}>Data e hora da partida *</Text>
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setShowScheduledDate(true)}
        disabled={disabled}
      >
        <Text style={styles.dateButtonText}>
          {formatMatchDate(scheduledAt.toISOString())}
        </Text>
      </TouchableOpacity>

      {showScheduledDate && (
        <DateTimePicker
          value={scheduledAt}
          mode="date"
          minimumDate={new Date()}
          onChange={handleScheduledDate}
        />
      )}
      {showScheduledTime && (
        <DateTimePicker
          value={scheduledAt}
          mode="time"
          onChange={handleScheduledTime}
        />
      )}

      <Text style={styles.label}>Prazo de confirmação *</Text>
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setShowDeadlineDate(true)}
        disabled={disabled}
      >
        <Text style={styles.dateButtonText}>
          {formatMatchDate(confirmationDeadline.toISOString())}
        </Text>
      </TouchableOpacity>

      {showDeadlineDate && (
        <DateTimePicker
          value={confirmationDeadline}
          mode="date"
          maximumDate={scheduledAt}
          onChange={handleDeadlineDate}
        />
      )}
      {showDeadlineTime && (
        <DateTimePicker
          value={confirmationDeadline}
          mode="time"
          onChange={handleDeadlineTime}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    marginTop: 12,
  },
  dateButton: {
    height: 44,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  dateButtonText: {
    fontSize: 15,
    color: '#333',
  },
});
```

### 13. `src/app/match/create.tsx`
Substituir o placeholder da Etapa 01:
```typescript
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import * as matchService from '../../services/match.service';
import { ChipSelect } from '../../components/ui/ChipSelect';
import { LocationFields } from '../../components/match/LocationFields';
import { DateTimeFields } from '../../components/match/DateTimeFields';
import { Modality, PlayerLevel } from '../../constants/enums';
import {
  MODALITY_LABELS,
  LEVEL_LABELS,
  MODALITY_MIN_PLAYERS,
} from '../../constants/labels';

const MODALITY_OPTIONS = Object.entries(MODALITY_LABELS).map(
  ([value, label]) => ({ value, label }),
);

const LEVEL_OPTIONS = [
  { value: '', label: 'Todos' },
  ...Object.entries(LEVEL_LABELS).map(([value, label]) => ({ label, value })),
];

// Tela de criação de partida.
// Subcomponentes extraídos: LocationFields, DateTimeFields.
export default function CreateMatchScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Campos do formulário
  const [title, setTitle] = useState('');
  const [modality, setModality] = useState<Modality | null>(null);
  const [locationName, setLocationName] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [locationUrl, setLocationUrl] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [scheduledAt, setScheduledAt] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    return d;
  });
  const [minPlayers, setMinPlayers] = useState('');
  const [maxPlayers, setMaxPlayers] = useState('');
  const [levelFilter, setLevelFilter] = useState<PlayerLevel | null>(null);
  const [costPerPlayer, setCostPerPlayer] = useState('');
  const [pixKey, setPixKey] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [confirmationDeadline, setConfirmationDeadline] = useState<Date>(
    () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(8, 0, 0, 0);
      return d;
    },
  );
  const [cancelDeadlineHours, setCancelDeadlineHours] = useState('2');

  const obtainLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Habilite a localização nas configurações.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLatitude(String(pos.coords.latitude));
      setLongitude(String(pos.coords.longitude));
    } catch {
      Alert.alert('Erro', 'Não foi possível obter sua localização.');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Preencher localização automaticamente no mount
  useEffect(() => {
    void obtainLocation();
  }, []);

  const handleModalityChange = (value: string) => {
    const mod = value as Modality;
    setModality(mod);
    const base = MODALITY_MIN_PLAYERS[mod];
    if (base) {
      setMinPlayers(String(base));
      setMaxPlayers(String(base + 2));
    }
  };

  const handleLevelChange = (value: string) => {
    setLevelFilter(value === '' ? null : (value as PlayerLevel));
  };

  const validate = (): string | null => {
    if (!modality) return 'Selecione a modalidade.';
    if (!locationName.trim()) return 'Informe o nome do local.';
    if (!locationAddress.trim()) return 'Informe o endereço.';
    if (!latitude || !longitude) return 'Localização não obtida. Toque em "Usar minha localização".';
    if (!minPlayers || parseInt(minPlayers, 10) < (MODALITY_MIN_PLAYERS[modality] ?? 1))
      return `Min. jogadores para ${MODALITY_LABELS[modality]} é ${MODALITY_MIN_PLAYERS[modality]}.`;
    if (!maxPlayers || parseInt(maxPlayers, 10) < parseInt(minPlayers, 10))
      return 'Max. jogadores deve ser >= min. jogadores.';
    if (confirmationDeadline >= scheduledAt)
      return 'Prazo de confirmação deve ser antes da data da partida.';
    if (whatsappUrl && !whatsappUrl.startsWith('https://chat.whatsapp.com/'))
      return 'Link do WhatsApp deve começar com https://chat.whatsapp.com/';
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      Alert.alert('Verifique os dados', validationError);
      return;
    }

    setIsLoading(true);

    try {
      const cost = costPerPlayer ? parseFloat(costPerPlayer) : undefined;

      const result = await matchService.create({
        modality: modality!,
        location_name: locationName.trim(),
        location_address: locationAddress.trim(),
        ...(locationUrl ? { location_url: locationUrl.trim() } : {}),
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        scheduled_at: scheduledAt.toISOString(),
        min_players: parseInt(minPlayers, 10),
        max_players: parseInt(maxPlayers, 10),
        ...(levelFilter ? { level_filter: levelFilter } : {}),
        ...(cost && cost > 0 ? { cost_per_player: cost } : {}),
        ...(cost && cost > 0 && pixKey ? { pix_key: pixKey.trim() } : {}),
        ...(whatsappUrl ? { whatsapp_group_url: whatsappUrl.trim() } : {}),
        confirmation_deadline: confirmationDeadline.toISOString(),
        cancel_deadline_hours: parseInt(cancelDeadlineHours, 10) || 2,
        ...(title.trim() ? { title: title.trim() } : {}),
      });

      router.replace(`/match/${result.id}`);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } }).response
          ?.data?.message ?? 'Erro ao criar partida. Tente novamente.';
      Alert.alert('Erro', message);
    } finally {
      setIsLoading(false);
    }
  };

  const cost = parseFloat(costPerPlayer);
  const showPix = !isNaN(cost) && cost > 0;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.label}>Título (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Vôlei da quinta"
        value={title}
        onChangeText={setTitle}
        editable={!isLoading}
      />

      <Text style={styles.label}>Modalidade *</Text>
      <ChipSelect
        options={MODALITY_OPTIONS}
        selected={modality ? [modality] : []}
        onToggle={handleModalityChange}
      />

      <LocationFields
        locationName={locationName}
        locationAddress={locationAddress}
        locationUrl={locationUrl}
        latitude={latitude}
        longitude={longitude}
        isLoadingLocation={isLoadingLocation}
        onChangeLocationName={setLocationName}
        onChangeLocationAddress={setLocationAddress}
        onChangeLocationUrl={setLocationUrl}
        onUseCurrentLocation={() => void obtainLocation()}
        disabled={isLoading}
      />

      <DateTimeFields
        scheduledAt={scheduledAt}
        confirmationDeadline={confirmationDeadline}
        onChangeScheduledAt={setScheduledAt}
        onChangeConfirmationDeadline={setConfirmationDeadline}
        disabled={isLoading}
      />

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Min. jogadores *</Text>
          <TextInput
            style={styles.input}
            value={minPlayers}
            onChangeText={setMinPlayers}
            keyboardType="number-pad"
            editable={!isLoading}
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Max. jogadores *</Text>
          <TextInput
            style={styles.input}
            value={maxPlayers}
            onChangeText={setMaxPlayers}
            keyboardType="number-pad"
            editable={!isLoading}
          />
        </View>
      </View>

      <Text style={styles.label}>Nível (opcional)</Text>
      <ChipSelect
        options={LEVEL_OPTIONS}
        selected={levelFilter ? [levelFilter] : ['']}
        onToggle={handleLevelChange}
      />

      <Text style={styles.label}>Custo por jogador (R$)</Text>
      <TextInput
        style={styles.input}
        placeholder="Gratuita"
        value={costPerPlayer}
        onChangeText={setCostPerPlayer}
        keyboardType="decimal-pad"
        editable={!isLoading}
      />

      {showPix && (
        <>
          <Text style={styles.label}>Chave Pix</Text>
          <TextInput
            style={styles.input}
            placeholder="CPF, telefone, email ou chave aleatória"
            value={pixKey}
            onChangeText={setPixKey}
            autoCapitalize="none"
            editable={!isLoading}
          />
        </>
      )}

      <Text style={styles.label}>Grupo WhatsApp (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="https://chat.whatsapp.com/..."
        value={whatsappUrl}
        onChangeText={setWhatsappUrl}
        keyboardType="url"
        autoCapitalize="none"
        editable={!isLoading}
      />

      <Text style={styles.label}>Horas para cancelar sem furo</Text>
      <TextInput
        style={styles.input}
        placeholder="2"
        value={cancelDeadlineHours}
        onChangeText={setCancelDeadlineHours}
        keyboardType="number-pad"
        editable={!isLoading}
      />

      <TouchableOpacity
        style={[styles.submitButton, isLoading && styles.buttonDisabled]}
        onPress={() => void handleSubmit()}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Criar Partida</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  submitButton: {
    marginTop: 32,
    height: 52,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
```

### Commits esperados (em ordem)
chore: inicializa branch feat/etapa-11b-home-create
chore: instala expo-location e @react-native-community/datetimepicker
chore: adiciona expo-location ao plugins do app.json
refactor: remove getSession de auth.service.ts (dead code)
feat: adiciona MODALITY_LABELS, MATCH_STATUS_LABELS e MODALITY_MIN_PLAYERS ao labels.ts
feat: cria utils/date.ts com formatMatchDate usando Intl.DateTimeFormat pt-BR
feat: cria stores/match.store.ts com fetchNearby, fetchMore, fetchOne e filtros
feat: cria components/ui/EmptyState.tsx
feat: cria components/match/MatchCard.tsx
feat: atualiza app/(tabs)/_layout.tsx com ícones Ionicons
feat: cria app/match/_layout.tsx com Stack local
feat: cria components/match/LocationFields.tsx
feat: cria components/match/DateTimeFields.tsx
feat: implementa tela Home com FlatList, filtros, paginação e FAB
feat: implementa tela Criar Partida com validação e subcomponentes

## Critério de Pronto

```bash
# 1. Branch correta
git branch --show-current
# Esperado: feat/etapa-11b-home-create

# 2. Sem alterações não commitadas
git status
# Esperado: nothing to commit, working tree clean

# 3. getSession removido mas resetPassword preservado
grep "getSession" src/services/auth.service.ts
# Esperado: nenhuma linha encontrada

grep "resetPassword" src/services/auth.service.ts
# Esperado: função encontrada (preservada)

# 4. Dependências instaladas
grep -E "expo-location|datetimepicker" package.json
# Esperado: ambas encontradas

# 5. expo-location no app.json
grep "expo-location" app.json
# Esperado: presente em plugins

# 6. Novas constantes em labels.ts
grep -E "MODALITY_LABELS|MATCH_STATUS_LABELS|MODALITY_MIN_PLAYERS" \
  src/constants/labels.ts
# Esperado: todas as 3 encontradas

# 7. formatMatchDate em utils/date.ts
grep "formatMatchDate" src/utils/date.ts
# Esperado: função exportada encontrada

# 8. match.store.ts criado com todas as actions
grep -E "fetchNearby|fetchMore|fetchOne|setFilter|resetFilters" \
  src/stores/match.store.ts
# Esperado: todas as 5 encontradas

# 9. Store sem persist middleware
grep "persist" src/stores/match.store.ts
# Esperado: nenhuma linha encontrada

# 10. setFilter NÃO chama fetchNearby automaticamente
grep -A5 "setFilter:" src/stores/match.store.ts | grep "fetchNearby"
# Esperado: nenhuma linha encontrada

# 11. Componentes criados
ls src/components/ui/EmptyState.tsx \
   src/components/match/MatchCard.tsx \
   src/components/match/LocationFields.tsx \
   src/components/match/DateTimeFields.tsx
# Esperado: todos os arquivos sem erro

# 12. FAB no Home com position absolute
grep "position.*absolute\|fab" \
  src/app/'(tabs)'/home/index.tsx
# Esperado: posicionamento absoluto encontrado

# 13. Paginação com guard duplo
grep "onEndReached\|meta.page.*meta.limit" \
  src/app/'(tabs)'/home/index.tsx
# Esperado: ambas as verificações encontradas

# 14. Create usa subcomponentes (não inline)
grep "LocationFields\|DateTimeFields" \
  src/app/match/create.tsx
# Esperado: ambos importados e usados

# 15. Create sucesso navega com replace
grep "router.replace" src/app/match/create.tsx
# Esperado: router.replace após criação bem-sucedida

# 16. TypeScript compila sem erros
npx tsc --noEmit
# Esperado: nenhum erro de tipo

# 17. Bundle compila sem erros
npx expo start --clear 2>&1 &
EXPO_PID=$!
sleep 20
kill $EXPO_PID 2>/dev/null
# Esperado: "Metro waiting on exp://..."
# NÃO aceitável: "FATAL ERROR", "Cannot find module"

# 18. Verificação manual
# [ ] Home abre e solicita permissão de localização
# [ ] Partidas aparecem em cards com título, modalidade, vagas, data formatada
# [ ] Filtros de nível e raio funcionam e atualizam a lista
# [ ] Pull-to-refresh recarrega a lista
# [ ] FAB "+" aparece no canto inferior direito
# [ ] FAB navega para a tela de criar partida
# [ ] Criar partida: localização preenchida automaticamente
# [ ] Ao selecionar modalidade, min_players é pré-preenchido
# [ ] Validação exibe Alert com o primeiro erro encontrado
# [ ] Criar partida com dados válidos navega para a tela de detalhe
```
