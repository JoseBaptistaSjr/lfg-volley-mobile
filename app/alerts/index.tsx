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

const MAX_ALERTS = 5;
const RADIUS_OPTIONS = [5, 10, 15, 25, 50].map((km) => ({
  label: `${km}km`,
  value: String(km),
}));

// Tela de gerenciamento de alertas "Me Avise".
export default function AlertsScreen() {
  const { alerts, isLoading, fetchAlerts, createAlert, updateAlert, deleteAlert } =
    useAlertStore();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedRadius, setSelectedRadius] = useState('10');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    void fetchAlerts();
  }, [fetchAlerts]);

  const handleCreate = useCallback(async () => {
    setIsCreating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        RNAlert.alert('Permissão negada', 'Habilite a localização para criar alertas.');
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      await createAlert({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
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
            {atLimit ? 'Limite atingido' : showCreateForm ? 'Cancelar' : '+ Criar Alerta'}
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

  if (isLoading && alerts.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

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
        ) : null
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
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 15,
    color: '#555',
    fontWeight: '500',
  },
  createButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#1C3461',
  },
  createButtonDisabled: {
    backgroundColor: '#d1d5db',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  createForm: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 8,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  formHint: {
    fontSize: 13,
    color: '#888',
    marginTop: 8,
  },
  confirmButton: {
    marginTop: 12,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#1C3461',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
