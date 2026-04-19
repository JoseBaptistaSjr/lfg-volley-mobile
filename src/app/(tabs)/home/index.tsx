import { View, Text, StyleSheet } from 'react-native';

// Placeholder — tela principal de partidas. Implementação na Etapa 04.
export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text>Home</Text>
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
