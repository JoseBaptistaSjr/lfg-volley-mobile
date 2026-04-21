import { View, Text, StyleSheet } from 'react-native';

// Placeholder — minhas partidas. Implementação na Etapa 05.
export default function MyMatchesScreen() {
  return (
    <View style={styles.container}>
      <Text>Minhas Partidas</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
