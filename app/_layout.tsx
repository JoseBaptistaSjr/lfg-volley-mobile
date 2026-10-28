import { Colors } from '../src/constants/colors';
import {
  ActivityIndicator,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Stack } from 'expo-router';
import { useAuthRedirect } from '../src/hooks/useAuthRedirect';
import PushNotificationRegistrar from '../src/components/providers/PushNotificationRegistrar';
import NotificationHandler from '../src/components/providers/NotificationHandler';

// Layout raiz da aplicação.
// Toda a lógica de redirecionamento está em useAuthRedirect.
export default function RootLayout() {
  const {
    isLoading,
    profileError,
    fetchProfile,
    logout,
    isAuthenticated,
    isProfileComplete,
  } = useAuthRedirect();

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (profileError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Não foi possível carregar seu perfil.
        </Text>
        <TouchableOpacity style={styles.button} onPress={fetchProfile}>
          <Text style={styles.buttonText}>Tentar novamente</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.linkButton} onPress={logout}>
          <Text style={styles.linkButtonText}>Sair</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="match" />
        <Stack.Screen name="alerts" />
        <Stack.Screen name="profile" />
      </Stack>

      {/* Push notifications — só quando autenticado e perfil completo */}
      {isAuthenticated && isProfileComplete && (
        <>
          <PushNotificationRegistrar />
          <NotificationHandler />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    width: '100%',
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    marginTop: 4,
    alignItems: 'center',
  },
  linkButtonText: {
    color: Colors.primary,
    fontSize: 16,
  },
});
