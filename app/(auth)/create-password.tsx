import { Colors } from '../../src/constants/colors';
import { useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { updatePassword } from '../../src/services/auth.service';
import { useAuthStore } from '../../src/stores/auth.store';

const MIN_PASSWORD_LENGTH = 6;

// Tela de criação de senha — último passo do fluxo de registro.
// Após salvar, o redirect é automático via useAuthRedirect:
// setLoading(true) → setSettingPassword(false) → fetchProfile → setLoading(false)
// useAuthRedirect detecta isLoading:false + isProfileComplete → redireciona.
export default function CreatePasswordScreen() {
  const router = useRouter();
  const { setLoading, setSettingPassword, fetchProfile } = useAuthStore();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoadingLocal] = useState(false);

  const passwordsMatch = password === confirmPassword;
  const isPasswordLongEnough = password.length >= MIN_PASSWORD_LENGTH;
  const isFormValid =
    isPasswordLongEnough && confirmPassword.length > 0 && passwordsMatch;

  const handleCreatePassword = async () => {
    if (!isFormValid) return;

    setIsLoadingLocal(true);

    try {
      await updatePassword(password);

      // ORDEM IMPORTA — não inverter:
      // 1. Bloquear redirect ANTES de liberar isSettingPassword
      //    Se setSettingPassword(false) vier primeiro, o useEffect de redirect
      //    em useAuthRedirect dispara com isLoading:false e redireciona
      //    antes de fetchProfile completar.
      setLoading(true);

      // 2. Liberar fluxo normal DEPOIS do bloqueio de loading ativo
      setSettingPassword(false);

      // 3. Carregar perfil (faz upsert no backend se necessário)
      await fetchProfile();

      // 4. Liberar redirect — useAuthRedirect detecta e navega
      setLoading(false);
    } catch (error) {
      const message = (error as Error).message ?? '';
      // O auth.service.ts traduz "auth session missing" para "Sessão expirada..."
      // Detectar pela mensagem PT-BR para mostrar o botão de navegação para o login.
      const isSessionExpired = message
        .toLowerCase()
        .includes('sessão expirada');

      if (isSessionExpired) {
        Alert.alert('Sessão expirada', message, [
          {
            text: 'Voltar para login',
            onPress: () => router.replace('/(auth)/login'),
          },
        ]);
      } else {
        Alert.alert(
          'Erro ao criar senha',
          message || 'Tente novamente em alguns instantes.',
        );
      }

      setIsLoadingLocal(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Crie sua senha</Text>
          <Text style={styles.subtitle}>
            Sua senha deve ter pelo menos {MIN_PASSWORD_LENGTH} caracteres
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            editable={!isLoading}
          />

          <TextInput
            style={[
              styles.input,
              confirmPassword.length > 0 &&
                !passwordsMatch &&
                styles.inputError,
            ]}
            placeholder="Confirmar senha"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoCapitalize="none"
            editable={!isLoading}
          />

          {confirmPassword.length > 0 && !passwordsMatch && (
            <Text style={styles.validationError}>As senhas não coincidem</Text>
          )}

          <TouchableOpacity
            style={[
              styles.button,
              (!isFormValid || isLoading) && styles.buttonDisabled,
            ]}
            onPress={handleCreatePassword}
            disabled={!isFormValid || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Criar senha</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  input: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 12,
  },
  inputError: {
    borderColor: Colors.error,
  },
  validationError: {
    width: '100%',
    color: Colors.error,
    fontSize: 13,
    marginBottom: 8,
    marginTop: -4,
  },
  button: {
    width: '100%',
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
