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
import { useRouter } from 'expo-router';
import { signIn } from '../../src/services/auth.service';

// Tela de login com email e senha.
// Após signIn, o onAuthStateChange (SIGNED_IN) em useAuthRedirect
// cuida de fetchProfile e redirect — sem navegação manual aqui.
export default function LoginScreen() {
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
      // Redirect automático via onAuthStateChange SIGNED_IN → useAuthRedirect
    } catch (error) {
      setLoginError((error as Error).message ?? 'Erro ao entrar');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Falta 1</Text>
      <Text style={styles.subtitle}>Entre para encontrar sua partida</Text>

      <TextInput
        style={styles.input}
        placeholder="seu@email.com"
        value={email}
        onChangeText={(v) => { setEmail(v); setLoginError(null); }}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!isLoading}
      />

      <TextInput
        style={styles.input}
        placeholder="Senha"
        value={password}
        onChangeText={(v) => { setPassword(v); setLoginError(null); }}
        secureTextEntry
        autoCapitalize="none"
        editable={!isLoading}
      />

      {loginError !== null && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{loginError}</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
            <Text style={styles.errorLink}>
              Não consegue entrar? Tente recuperar sua senha.
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
        onPress={handleSignIn}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.primaryButtonText}>Entrar</Text>
        )}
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
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
  },
  input: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 12,
  },
  errorContainer: {
    width: '100%',
    marginBottom: 12,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginBottom: 4,
  },
  errorLink: {
    color: '#2563EB',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  primaryButton: {
    width: '100%',
    height: 48,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  outlineButton: {
    width: '100%',
    height: 48,
    borderWidth: 1.5,
    borderColor: '#2563EB',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  outlineButtonText: {
    color: '#2563EB',
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    marginTop: 4,
    alignItems: 'center',
  },
  linkButtonText: {
    color: '#999',
    fontSize: 15,
  },
});
