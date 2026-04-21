import { View, Text, StyleSheet } from 'react-native';

// Placeholder — criar partida. Implementação na Etapa 04.
export default function CreateMatchScreen() {
  return (
    <View style={styles.container}>
      <Text>Criar Partida</Text>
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
