import {
  FlatList,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { IMatch } from '../../types/match.types';
import { MatchCard } from './MatchCard';
import { EmptyState } from '../ui/EmptyState';

interface MatchListTabProps {
  matches: IMatch[];
  isLoading: boolean;
  onRefresh: () => void;
  emptyMessage: string;
  onPressMatch: (matchId: string) => void;
}

// FlatList reutilizável de partidas com pull-to-refresh e empty state.
// Usado em Minhas Partidas (abas Organizadas e Participando).
export function MatchListTab({
  matches,
  isLoading,
  onRefresh,
  emptyMessage,
  onPressMatch,
}: MatchListTabProps) {
  if (isLoading && matches.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <FlatList
      data={matches}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <MatchCard match={item} onPress={() => onPressMatch(item.id)} />
      )}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
      }
      ListEmptyComponent={
        <EmptyState icon="📋" title={emptyMessage} />
      }
      contentContainerStyle={
        matches.length === 0 ? styles.emptyList : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyList: {
    flexGrow: 1,
  },
});
