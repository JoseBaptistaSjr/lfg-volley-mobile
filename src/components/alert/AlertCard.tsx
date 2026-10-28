import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { IAlert } from '../../types/alert.types';
import { Colors } from '../../constants/colors';

interface AlertCardProps {
  alert: IAlert;
  onToggle: (alertId: string, active: boolean) => void;
  onDelete: (alertId: string) => void;
}

// Card de alerta geoespacial "Me Avise".
// Exibe raio, coordenadas, status e ações de toggle e exclusão.
export function AlertCard({ alert, onToggle, onDelete }: AlertCardProps) {
  const handleDelete = () => {
    Alert.alert(
      'Deletar alerta?',
      'Você não receberá mais notificações desta área.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Deletar',
          style: 'destructive',
          onPress: () => onDelete(alert.id),
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.info}>
        <Text style={styles.radius}>Raio de {alert.radius_km} km</Text>
        <Text style={styles.coords}>
          {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
        </Text>
        <View
          style={[
            styles.badge,
            alert.active ? styles.badgeActive : styles.badgeInactive,
          ]}
        >
          <Text style={styles.badgeText}>
            {alert.active ? 'Ativo' : 'Inativo'}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            alert.active ? styles.toggleOff : styles.toggleOn,
          ]}
          onPress={() => onToggle(alert.id, !alert.active)}
        >
          <Text style={styles.toggleText}>
            {alert.active ? 'Pausar' : 'Ativar'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  radius: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  coords: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  badgeActive: {
    backgroundColor: Colors.badgeConfirmedBg,
  },
  badgeInactive: {
    backgroundColor: Colors.badgeClosedBg,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.badgeText,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  toggleOn: {
    backgroundColor: Colors.badgeConfirmedBg,
  },
  toggleOff: {
    backgroundColor: Colors.badgeWarningBg,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.badgeText,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.badgeCancelledBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontSize: 14,
    color: Colors.danger,
    fontWeight: '700',
  },
});
