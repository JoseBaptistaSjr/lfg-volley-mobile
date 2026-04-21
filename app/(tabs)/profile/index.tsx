import { View, Text, StyleSheet } from 'react-native';

// Placeholder — perfil do jogador. Implementação na Etapa 03.
export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text>Perfil</Text>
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
