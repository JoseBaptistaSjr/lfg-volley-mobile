import { useCallback, useRef, useState } from 'react';
import * as Location from 'expo-location';

export interface Coords {
  latitude: number;
  longitude: number;
}

// idle: ainda não solicitado | loading: obtendo posição | granted: ok
// denied: negado, mas pode pedir de novo | blocked: negado em definitivo
// (só pelas configurações) | unavailable: GPS desligado/erro ao obter posição
export type LocationStatus =
  'idle' | 'loading' | 'granted' | 'denied' | 'blocked' | 'unavailable';

// Encapsula permissão + leitura da posição atual.
// A última posição obtida fica em cache (ref) para refresh/paginação/filtros.
export function useCurrentLocation() {
  const [status, setStatus] = useState<LocationStatus>('idle');
  const coordsRef = useRef<Coords | null>(null);

  const request = useCallback(async (): Promise<Coords | null> => {
    setStatus('loading');
    try {
      let permission = await Location.getForegroundPermissionsAsync();
      if (permission.status !== 'granted' && permission.canAskAgain) {
        permission = await Location.requestForegroundPermissionsAsync();
      }

      if (permission.status !== 'granted') {
        setStatus(permission.canAskAgain ? 'denied' : 'blocked');
        return null;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      coordsRef.current = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      setStatus('granted');
      return coordsRef.current;
    } catch {
      setStatus('unavailable');
      return null;
    }
  }, []);

  return { status, coordsRef, request };
}
