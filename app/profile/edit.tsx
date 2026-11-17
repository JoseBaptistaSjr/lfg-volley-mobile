import { Colors } from '../../src/constants/colors';
import { useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/stores/auth.store';
import { IUser } from '../../src/types/user.types';
import { extractApiError } from '../../src/utils/error';
import { updateProfile } from '../../src/services/user.service';
import { ChipSelect } from '../../src/components/ui/ChipSelect';
import { PlayerLevel, PlayerPosition } from '../../src/constants/enums';
import { LEVEL_LABELS, POSITION_LABELS } from '../../src/constants/labels';

const LEVEL_OPTIONS = Object.entries(LEVEL_LABELS).map(([value, label]) => ({
  value,
  label,
}));

const POSITION_OPTIONS = Object.entries(POSITION_LABELS).map(
  ([value, label]) => ({ value, label }),
);

// Tela de edição de perfil.
// Pré-preenche com dados do store. Salva via PATCH /users/me.
export default function EditProfileScreen() {
  const { user } = useAuthStore();

  // Sem usuário (sessão encerrada), o useAuthRedirect do layout raiz
  // redireciona para o login. Guard separado do formulário para que os
  // hooks do formulário sejam sempre chamados na mesma ordem.
  if (!user) return null;

  return <EditProfileForm user={user} />;
}

function EditProfileForm({ user }: { user: IUser }) {
  const router = useRouter();
  const headerHeight = useHeaderHeight();

  const [name, setName] = useState(user.name);
  const [city, setCity] = useState(user.city ?? '');
  const [level, setLevel] = useState<PlayerLevel | null>(user.self_level);
  const [positions, setPositions] = useState<PlayerPosition[]>(
    (user.positions as PlayerPosition[]) ?? [],
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleLevelChange = (value: string) => {
    setLevel(value as PlayerLevel);
  };

  const handlePositionToggle = (value: string) => {
    setPositions((prev) => {
      const pos = value as PlayerPosition;
      return prev.includes(pos)
        ? prev.filter((p) => p !== pos)
        : [...prev, pos];
    });
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Nome obrigatório', 'Informe seu nome para continuar.');
      return;
    }
    if (positions.length === 0) {
      Alert.alert('Posição obrigatória', 'Selecione ao menos uma posição.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await updateProfile({
        name: name.trim(),
        city: city.trim() || undefined,
        self_level: level ?? undefined,
        positions,
      });

      // Atualizar store fora de componente — evita closure stale
      useAuthStore.getState().setUser(result);
      Alert.alert(
        'Perfil atualizado',
        'Suas informações foram salvas com sucesso.',
        [{ text: 'OK', onPress: () => router.back() }],
      );
    } catch (error) {
      Alert.alert('Erro', extractApiError(error, 'Erro ao salvar perfil'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Nome *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          editable={!isLoading}
        />

        <Text style={styles.label}>Cidade</Text>
        <TextInput
          style={styles.input}
          value={city}
          onChangeText={setCity}
          placeholder="Ex: São Paulo"
          autoCapitalize="words"
          editable={!isLoading}
        />

        <Text style={styles.label}>Nível</Text>
        <ChipSelect
          options={LEVEL_OPTIONS}
          selected={level ? [level] : []}
          onToggle={handleLevelChange}
        />

        <Text style={[styles.label, styles.labelSpacing]}>Posições *</Text>
        <ChipSelect
          options={POSITION_OPTIONS}
          selected={positions}
          onToggle={handlePositionToggle}
        />

        <TouchableOpacity
          style={[styles.saveButton, isLoading && styles.buttonDisabled]}
          onPress={() => void handleSave()}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Salvar</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 8,
    marginTop: 16,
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
    backgroundColor: Colors.white,
  },
  saveButton: {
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
  saveButtonText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '600',
  },
});
