import { View, TouchableOpacity, Text, Alert, StyleSheet } from 'react-native';
import { IMatch } from '../../types/match.types';
import { Colors } from '../../constants/colors';
import { MatchStatus } from '../../constants/enums';

interface OrganizerActionsProps {
  match: IMatch;
  onCancel: () => void;
  isLoading: boolean;
}

// Ações exclusivas do organizador.
// Renderiza apenas quando a partida está em andamento (não CANCELLED/CLOSED).
export function OrganizerActions({
  match,
  onCancel,
  isLoading,
}: OrganizerActionsProps) {
  if (
    match.status === MatchStatus.CANCELLED ||
    match.status === MatchStatus.CLOSED
  ) {
    return null;
  }

  const handleCancel = () => {
    Alert.alert(
      'Cancelar partida?',
      'Todos os jogadores serão notificados. Esta ação não pode ser desfeita.',
      [
        { text: 'Voltar', style: 'cancel' },
        {
          text: 'Cancelar Partida',
          style: 'destructive',
          onPress: onCancel,
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Ações do Organizador</Text>
      <TouchableOpacity
        style={[styles.cancelButton, isLoading && styles.buttonDisabled]}
        onPress={handleCancel}
        disabled={isLoading}
      >
        <Text style={styles.cancelButtonText}>Cancelar Partida</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    padding: 16,
    marginBottom: 8,
  },
  header: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  cancelButton: {
    height: 44,
    borderRadius: 8,
    backgroundColor: Colors.badgeCancelledBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.error,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.danger,
  },
});
