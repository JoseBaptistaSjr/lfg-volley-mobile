import { Colors } from '../../src/constants/colors';
import { useState, useEffect, useRef } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  verifyOtp,
  sendVerificationOtp,
} from '../../src/services/auth.service';
import { useAuthStore } from '../../src/stores/auth.store';

const RESEND_COOLDOWN_SECONDS = 60;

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
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Limpar interval ao desmontar o componente
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const startCooldown = () => {
    setCooldown(RESEND_COOLDOWN_SECONDS);
    intervalRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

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

  const handleResend = async () => {
    if (!email) {
      Alert.alert(
        'Erro',
        'Email não encontrado. Volte e informe o email novamente.',
      );
      return;
    }

    setIsResending(true);

    try {
      await sendVerificationOtp(email);
      startCooldown();
      Alert.alert(
        'Código reenviado',
        'Enviamos um novo código para o seu email.',
      );
    } catch (error) {
      Alert.alert(
        'Erro ao reenviar',
        (error as Error).message ??
          'Não foi possível reenviar o código. Tente novamente.',
      );
    } finally {
      setIsResending(false);
    }
  };

  const resendDisabled = isResending || cooldown > 0 || isLoading;
  const resendLabel = isResending
    ? 'Enviando...'
    : cooldown > 0
      ? `Reenviar em ${cooldown}s`
      : 'Reenviar código';

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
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
            style={[
              styles.button,
              (isLoading || !code.trim()) && styles.buttonDisabled,
            ]}
            onPress={handleVerify}
            disabled={isLoading || !code.trim()}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.buttonText}>Confirmar código</Text>
            )}
          </TouchableOpacity>

          {/* Reenviar código com cooldown */}
          <TouchableOpacity
            style={[
              styles.resendButton,
              resendDisabled && styles.resendButtonDisabled,
            ]}
            onPress={() => void handleResend()}
            disabled={resendDisabled}
          >
            {isResending ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
              <Text
                style={[
                  styles.resendText,
                  resendDisabled && styles.resendTextDisabled,
                ]}
              >
                {resendLabel}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            disabled={isLoading}
          >
            <Text style={styles.backButtonText}>Voltar para login</Text>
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
  resendButton: {
    marginTop: 20,
    height: 40,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendButtonDisabled: {
    opacity: 0.5,
  },
  resendText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  resendTextDisabled: {
    color: Colors.textMuted,
  },
  backButton: {
    marginTop: 8,
    alignItems: 'center',
  },
  backButtonText: {
    color: Colors.primary,
    fontSize: 16,
  },
});
