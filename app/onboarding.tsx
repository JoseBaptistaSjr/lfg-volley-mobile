import { Colors } from '../src/constants/colors';
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { updateProfile } from '../src/services/user.service';
import { useAuthStore } from '../src/stores/auth.store';
import { ChipSelect } from '../src/components/ui/ChipSelect';
import { LEVEL_LABELS, POSITION_LABELS } from '../src/constants/labels';
import { PlayerLevel, PlayerPosition } from '../src/constants/enums';

// Opções de nível para seleção única
const LEVEL_OPTIONS = Object.entries(LEVEL_LABELS).map(([value, label]) => ({
  value,
  label,
}));

// Opções de posição para seleção múltipla
const POSITION_OPTIONS = Object.entries(POSITION_LABELS).map(
  ([value, label]) => ({ value, label }),
);

// Tela de onboarding — exibida no primeiro acesso após login.
// Coleta cidade, nível e posições para completar o perfil.
// Após salvar, setUser recalcula isProfileComplete → redirect automático via
// useAuthRedirect no _layout.tsx.
export default function OnboardingScreen() {
  const { setUser } = useAuthStore();
  const [city, setCity] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string[]>([]);
  const [selectedPositions, setSelectedPositions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleLevelToggle = (value: string) => {
    // Nível é seleção única — substituir valor anterior
    setSelectedLevel([value]);
  };

  const handlePositionToggle = (value: string) => {
    setSelectedPositions((prev) =>
      prev.includes(value)
        ? prev.filter((p) => p !== value)
        : [...prev, value],
    );
  };

  const handleSubmit = async () => {
    if (!city.trim()) {
      Alert.alert('Cidade obrigatória', 'Informe sua cidade para continuar.');
      return;
    }

    if (selectedLevel.length === 0) {
      Alert.alert('Nível obrigatório', 'Selecione seu nível de jogo.');
      return;
    }

    if (selectedPositions.length === 0) {
      Alert.alert(
        'Posição obrigatória',
        'Selecione ao menos uma posição que você joga.',
      );
      return;
    }

    setIsLoading(true);

    try {
      const updatedUser = await updateProfile({
        city: city.trim(),
        // ChipSelect usa string[] — os valores são PlayerLevel/PlayerPosition válidos
        self_level: selectedLevel[0] as PlayerLevel,
        positions: selectedPositions as PlayerPosition[],
      });

      // setUser recalcula isProfileComplete → useAuthRedirect detecta e
      // redireciona para /(tabs)/home automaticamente
      setUser(updatedUser);
    } catch (error) {
      Alert.alert(
        'Erro ao salvar perfil',
        (error as Error).message ?? 'Tente novamente em alguns instantes.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Complete seu perfil</Text>
      <Text style={styles.subtitle}>
        Precisamos de algumas informações para encontrar as melhores partidas
        para você
      </Text>

      <Text style={styles.label}>Sua cidade</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: São Paulo"
        value={city}
        onChangeText={setCity}
        autoCapitalize="words"
        editable={!isLoading}
      />

      <Text style={styles.label}>Seu nível</Text>
      <ChipSelect
        options={LEVEL_OPTIONS}
        selected={selectedLevel}
        onToggle={handleLevelToggle}
      />

      <Text style={[styles.label, styles.labelSpacing]}>
        Posições que você joga
      </Text>
      <ChipSelect
        options={POSITION_OPTIONS}
        selected={selectedPositions}
        onToggle={handlePositionToggle}
      />

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Começar</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 32,
    lineHeight: 22,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  labelSpacing: {
    marginTop: 20,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 20,
  },
  button: {
    marginTop: 32,
    height: 52,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '600',
  },
});
