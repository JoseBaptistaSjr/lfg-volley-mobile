import { Colors } from '../../src/constants/colors';
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { signIn } from '../../src/services/auth.service';
import { IS_DEMO_MODE } from '../../src/config/demo';
import { DemoLogin } from '../../src/components/auth/DemoLogin';

export default function LoginScreen() {
  return IS_DEMO_MODE ? <DemoLogin /> : <PasswordLogin />;
}

function PasswordLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const isEmailValid = email.trim().length > 0 && email.includes('@');
  const isPasswordValid = password.length > 0;

  const handleSignIn = async () => {
    if (!isEmailValid || !isPasswordValid) {
      Alert.alert('Campos obrigatórios', 'Informe email e senha para entrar.');
      return;
    }

    setIsLoading(true);
    setLoginError(null);

    try {
      await signIn(email.trim().toLowerCase(), password);
    } catch (error) {
      setLoginError((error as Error).message ?? 'Erro ao entrar');
    } finally {
      setIsLoading(false);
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
          {/* Logo */}
          <View style={styles.logoArea}>
            <Text style={styles.logoEmoji}>🏐</Text>
            <Text style={styles.logoTitle}>FALTA 1</Text>
            <Text style={styles.logoSubtitle}>
              Encontre sua próxima partida
            </Text>
          </View>

          {/* Form */}
          <View style={styles.formArea}>
            <TextInput
              style={styles.input}
              placeholder="seu@email.com"
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                setLoginError(null);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
            />

            <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                setLoginError(null);
              }}
              secureTextEntry
              autoCapitalize="none"
              editable={!isLoading}
            />

            {loginError !== null && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{loginError}</Text>
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/forgot-password')}
                >
                  <Text style={styles.errorLink}>
                    Esqueceu a senha? Toque aqui.
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Botão principal — ouro com texto navy */}
            <TouchableOpacity
              style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
              onPress={() => void handleSignIn()}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>
                {isLoading ? 'Entrando...' : 'Entrar'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.outlineButton}
              onPress={() => router.push('/(auth)/register')}
              disabled={isLoading}
            >
              <Text style={styles.outlineButtonText}>Criar conta</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => router.push('/(auth)/forgot-password')}
              disabled={isLoading}
            >
              <Text style={styles.linkButtonText}>Esqueci minha senha</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoEmoji: {
    fontSize: 56,
    marginBottom: 8,
  },
  logoTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: Colors.accent,
    letterSpacing: 4,
  },
  logoSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 6,
    letterSpacing: 0.5,
  },
  formArea: {
    width: '100%',
  },
  input: {
    width: '100%',
    height: 52,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 12,
    color: Colors.white,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  errorContainer: {
    marginBottom: 12,
  },
  errorText: {
    color: Colors.errorOnDark,
    fontSize: 14,
    marginBottom: 4,
  },
  errorLink: {
    color: Colors.accent,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  primaryButton: {
    width: '100%',
    height: 52,
    backgroundColor: Colors.accent,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    marginBottom: 12,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: Colors.primary,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  outlineButton: {
    width: '100%',
    height: 52,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  outlineButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    marginTop: 8,
    alignItems: 'center',
  },
  linkButtonText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 15,
  },
});
