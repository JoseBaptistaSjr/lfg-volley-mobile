import { DEMO_COORDS, IS_DEMO_MODE } from '../../src/config/demo';
import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert as RNAlert,
} from 'react-native';
import * as Location from 'expo-location';
import { useAlertStore } from '../../src/stores/alert.store';
import { AlertCard } from '../../src/components/alert/AlertCard';
import { ChipSelect } from '../../src/components/ui/ChipSelect';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors } from '../../src/constants/colors';

const MAX_ALERTS = 5;
const RADIUS_OPTIONS = [5, 10, 15, 25, 50].map((km) => ({
  label: `${km}km`,
  value: String(km),
}));

// Tela de gerenciamento de alertas "Me Avise".
export default function AlertsScreen() {
  const {
    alerts,
    isLoading,
    error,
    fetchAlerts,
    createAlert,
    updateAlert,
    deleteAlert,
  } = useAlertStore();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedRadius, setSelectedRadius] = useState('10');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    void fetchAlerts();
  }, [fetchAlerts]);

  const handleCreate = useCallback(async () => {
    setIsCreating(true);
    try {
      let coords = DEMO_COORDS;

      if (!IS_DEMO_MODE) {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          RNAlert.alert(
            'Permissão negada',
            'Habilite a localização para criar alertas.',
          );
          return;
        }

        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        coords = pos.coords;
      }

      await createAlert({
        latitude: coords.latitude,
        longitude: coords.longitude,
        radius_km: parseInt(selectedRadius, 10),
      });

      setShowCreateForm(false);
      setSelectedRadius('10');
    } catch {
      // Alert já exibido pelo store em caso de erro do backend
    } finally {
      setIsCreating(false);
    }
  }, [createAlert, selectedRadius]);

  // Carregamento inicial — sem dados ainda
  if (isLoading && alerts.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Falha de carregamento sem dados em cache — diferenciar de lista vazia
  if (error && alerts.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>
          Não foi possível carregar seus alertas
        </Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => void fetchAlerts()}
        >
          <Text style={styles.retryText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const atLimit = alerts.length >= MAX_ALERTS;

  const listHeader = (
    <View>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>
          {alerts.length}/{MAX_ALERTS} alertas
        </Text>
        <TouchableOpacity
          style={[styles.createButton, atLimit && styles.createButtonDisabled]}
          onPress={() => !atLimit && setShowCreateForm((v) => !v)}
          disabled={atLimit}
        >
          <Text style={styles.createButtonText}>
            {atLimit
              ? 'Limite atingido'
              : showCreateForm
                ? 'Cancelar'
                : '+ Criar Alerta'}
          </Text>
        </TouchableOpacity>
      </View>

      {showCreateForm && (
        <View style={styles.createForm}>
          <Text style={styles.formLabel}>Raio de notificação</Text>
          <ChipSelect
            options={RADIUS_OPTIONS}
            selected={[selectedRadius]}
            onToggle={setSelectedRadius}
          />
          <Text style={styles.formHint}>
            📍 Sua localização atual será usada como centro do alerta
          </Text>
          <TouchableOpacity
            style={[styles.confirmButton, isCreating && styles.buttonDisabled]}
            onPress={() => void handleCreate()}
            disabled={isCreating}
          >
            <Text style={styles.confirmButtonText}>
              {isCreating ? 'Criando...' : 'Confirmar'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <FlatList
      data={alerts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <AlertCard
          alert={item}
          onToggle={(alertId, active) => void updateAlert(alertId, { active })}
          onDelete={(alertId) => void deleteAlert(alertId)}
        />
      )}
      ListHeaderComponent={listHeader}
      ListEmptyComponent={
        !isLoading ? (
          <EmptyState
            icon="🔔"
            title="Nenhum alerta criado"
            message="Crie um alerta para ser notificado quando houver partidas perto de você."
          />
        ) : undefined
      }
      contentContainerStyle={
        alerts.length === 0 ? styles.emptyList : styles.list
      }
    />
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    height: 44,
    paddingHorizontal: 28,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  list: {
    paddingBottom: 32,
  },
  emptyList: {
    flexGrow: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerTitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  createButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.primary,
  },
  createButtonDisabled: {
    backgroundColor: Colors.disabled,
  },
  createButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  createForm: {
    backgroundColor: Colors.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: 8,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  formHint: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 8,
  },
  confirmButton: {
    marginTop: 12,
    height: 44,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
});
