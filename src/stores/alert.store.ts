import { create } from 'zustand';
import { Alert } from 'react-native';
import { IAlert, ICreateAlert, IUpdateAlert } from '../types/alert.types';
import * as alertService from '../services/alert.service';
import { extractApiError } from '../utils/error';

interface AlertState {
  alerts: IAlert[];
  isLoading: boolean;
  fetchAlerts: () => Promise<void>;
  createAlert: (data: ICreateAlert) => Promise<void>;
  updateAlert: (alertId: string, data: IUpdateAlert) => Promise<void>;
  deleteAlert: (alertId: string) => Promise<void>;
}

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: [],
  isLoading: false,

  fetchAlerts: async () => {
    set({ isLoading: true });
    try {
      const alerts = await alertService.findByUser();
      set({ alerts });
    } catch {
      // Falha silenciosa — lista permanece vazia
    } finally {
      set({ isLoading: false });
    }
  },

  createAlert: async (data) => {
    try {
      await alertService.create(data);
      await get().fetchAlerts();
    } catch (error) {
      Alert.alert('Erro', extractApiError(error, 'Erro ao criar alerta'));
      throw error; // Propagar para fechar o form apenas se sucesso
    }
  },

  updateAlert: async (alertId, data) => {
    try {
      await alertService.update(alertId, data);
      await get().fetchAlerts();
    } catch (error) {
      Alert.alert('Erro', extractApiError(error, 'Erro ao atualizar alerta'));
    }
  },

  deleteAlert: async (alertId) => {
    try {
      await alertService.remove(alertId);
      await get().fetchAlerts();
    } catch (error) {
      Alert.alert('Erro', extractApiError(error, 'Erro ao deletar alerta'));
    }
  },
}));
