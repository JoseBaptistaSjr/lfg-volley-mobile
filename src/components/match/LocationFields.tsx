import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Colors } from '../../constants/colors';

interface LocationFieldsProps {
  locationName: string;
  locationAddress: string;
  locationUrl: string;
  latitude: string;
  longitude: string;
  isLoadingLocation: boolean;
  onChangeLocationName: (v: string) => void;
  onChangeLocationAddress: (v: string) => void;
  onChangeLocationUrl: (v: string) => void;
  onUseCurrentLocation: () => void;
  disabled?: boolean;
}

// Campos de localização para o formulário de criação de partida.
export function LocationFields({
  locationName,
  locationAddress,
  locationUrl,
  latitude,
  longitude,
  isLoadingLocation,
  onChangeLocationName,
  onChangeLocationAddress,
  onChangeLocationUrl,
  onUseCurrentLocation,
  disabled,
}: LocationFieldsProps) {
  return (
    <View>
      <Text style={styles.label}>Nome do local *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Quadra do SESC"
        value={locationName}
        onChangeText={onChangeLocationName}
        editable={!disabled}
      />

      <Text style={styles.label}>Endereço *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Av. Paulista, 100 - São Paulo"
        value={locationAddress}
        onChangeText={onChangeLocationAddress}
        editable={!disabled}
      />

      <Text style={styles.label}>Link Google Maps (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="https://maps.app.goo.gl/..."
        value={locationUrl}
        onChangeText={onChangeLocationUrl}
        keyboardType="url"
        autoCapitalize="none"
        editable={!disabled}
      />

      <View style={styles.coordsRow}>
        <Text style={styles.coordsText}>
          {latitude && longitude
            ? `📍 ${parseFloat(latitude).toFixed(5)}, ${parseFloat(longitude).toFixed(5)}`
            : '📍 Localização não obtida'}
        </Text>
        <TouchableOpacity
          style={styles.locationButton}
          onPress={onUseCurrentLocation}
          disabled={isLoadingLocation || disabled}
        >
          <Text style={styles.locationButtonText}>
            {isLoadingLocation ? 'Obtendo...' : 'Usar minha localização'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    backgroundColor: Colors.white,
  },
  coordsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    flexWrap: 'wrap',
    gap: 8,
  },
  coordsText: {
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  locationButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  locationButtonText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
  },
});
