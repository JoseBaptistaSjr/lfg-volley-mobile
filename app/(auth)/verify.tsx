import { Colors } from '../../src/constants/colors';
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { verifyOtp } from '../../src/services/auth.service';
import { useAuthStore } from '../../src/stores/auth.store';

// Tela de verificação do código OTP recebido por email.
// O email é passado como parâmetro de rota pela tela de login.
// Após verificação bem-sucedida, o onAuthStateChange no _layout.tsx
// detecta a nova sessão e redireciona para (tabs)/home automaticamente.
export default function VerifyScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const { setToken, setSettingPassword } = useAuthStore();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleVerify = async () => {
    const trimmedCode = code.trim();

    if (!trimmedCode || trimmedCode.length < 8) {
      Alert.alert('Código inválido', 'Informe o código de 8 dígitos do email.');
      return;
    }

    if (!email) {
      Alert.alert('Erro', 'Email não encontrado. Volte e tente novamente.');
      return;
    }

    setIsLoading(true);

    try {
      const session = await verifyOtp(email, trimmedCode);

      // ORDEM IMPORTA — não inverter:
      // 1. Bloquear redirect ANTES de setar token
      //    Se setToken vier primeiro, onAuthStateChange dispara SIGNED_IN
      //    com isSettingPassword=false e aciona fetchProfile+redirect
      //    antes do usuário criar a senha.
      setSettingPassword(true);

      // 2. Setar token DEPOIS do bloqueio estar ativo
      setToken(session.access_token);

      router.push({
        pathname: '/(auth)/create-password',
        params: { email: email ?? '' },
      });
    } catch (error) {
      Alert.alert(
        'Código inválido',
        (error as Error).message ?? 'Verifique o código e tente novamente.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Text style={styles.title}>Verifique seu email</Text>
      <Text style={styles.subtitle}>
        Enviamos um código de 8 dígitos para{'\n'}
        <Text style={styles.email}>{email}</Text>
      </Text>

      <TextInput
        style={styles.input}
        placeholder="00000000"
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        maxLength={8}
        editable={!isLoading}
      />

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleVerify}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Confirmar código</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
        disabled={isLoading}
      >
        <Text style={styles.backButtonText}>Voltar para login</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  email: {
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  input: {
    width: '100%',
    height: 56,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 24,
    textAlign: 'center',
    letterSpacing: 8,
    marginBottom: 16,
  },
  button: {
    width: '100%',
    height: 48,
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
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  backButtonText: {
    color: Colors.primary,
    fontSize: 16,
  },
});
