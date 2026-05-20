import { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useMyMatchesStore } from '../../../src/stores/my-matches.store';
import { MatchListTab } from '../../../src/components/match/MatchListTab';

type TabKey = 'organized' | 'participating';

// Tela Minhas Partidas com duas abas: Organizadas e Participando.
// Abas com estado local e underline navy — sem ViewPager.
export default function MyMatchesScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('organized');
  const { organized, participating, isLoading, fetchAll } = useMyMatchesStore();

  useFocusEffect(
    useCallback(() => {
      void fetchAll();
    }, [fetchAll]),
  );

  const handlePressMatch = (matchId: string) => {
    router.push(`/match/${matchId}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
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

      {activeTab === 'organized' ? (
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
    backgroundColor: '#f5f5f5',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    position: 'relative',
  },
  tabText: {
    fontSize: 15,
    color: '#888',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#1C3461',
    fontWeight: '700',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#1C3461',
  },
});
