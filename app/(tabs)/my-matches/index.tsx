import { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useMyMatchesStore } from '../../../src/stores/my-matches.store';
import { MatchListTab } from '../../../src/components/match/MatchListTab';
import { Colors } from '../../../src/constants/colors';

type TabKey = 'organized' | 'participating';

// Tela Minhas Partidas com duas abas: Organizadas e Participando.
// Abas com estado local e underline navy — sem ViewPager.
export default function MyMatchesScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('organized');
  const { organized, participating, isLoading, error, fetchAll } = useMyMatchesStore();

  useFocusEffect(
    useCallback(() => {
      void fetchAll();
    }, [fetchAll]),
  );

  const handlePressMatch = (matchId: string) => {
    router.push(`/match/${matchId}`);
  };

  const tabBar = (
    <View style={styles.tabBar}>
      {(['organized', 'participating'] as TabKey[]).map((tab) => (
        <TouchableOpacity
          key={tab}
          style={styles.tab}
          onPress={() => setActiveTab(tab)}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === tab && styles.tabTextActive,
            ]}
          >
            {tab === 'organized' ? 'Organizadas' : 'Participando'}
          </Text>
          {activeTab === tab && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {tabBar}

      {error && !isLoading ? (
        <View style={styles.centered}>
          <Text style={styles.errorTitle}>Não foi possível carregar suas partidas</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => void fetchAll()}
          >
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : activeTab === 'organized' ? (
        <MatchListTab
          matches={organized}
          isLoading={isLoading}
          onRefresh={() => void fetchAll()}
          emptyMessage="Você ainda não organizou nenhuma partida"
          onPressMatch={handlePressMatch}
        />
      ) : (
        <MatchListTab
          matches={participating}
          isLoading={isLoading}
          onRefresh={() => void fetchAll()}
          emptyMessage="Você não está participando de nenhuma partida"
          onPressMatch={handlePressMatch}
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
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    position: 'relative',
  },
  tabText: {
    fontSize: 15,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    height: 44,
    paddingHorizontal: 28,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
});
