import { Colors } from '../../src/constants/colors';
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import * as matchService from '../../src/services/match.service';
import { ChipSelect } from '../../src/components/ui/ChipSelect';
import { LocationFields } from '../../src/components/match/LocationFields';
import { DateTimeFields } from '../../src/components/match/DateTimeFields';
import { Modality, PlayerLevel } from '../../src/constants/enums';
import {
  MODALITY_LABELS,
  LEVEL_LABELS,
  MODALITY_MIN_PLAYERS,
} from '../../src/constants/labels';

const MODALITY_OPTIONS = Object.entries(MODALITY_LABELS).map(
  ([value, label]) => ({ value, label }),
);

const LEVEL_OPTIONS = [
  { value: '', label: 'Todos' },
  ...Object.entries(LEVEL_LABELS).map(([value, label]) => ({ label, value })),
];

// Tela de criação de partida.
// Subcomponentes extraídos: LocationFields, DateTimeFields.
export default function CreateMatchScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Campos do formulário
  const [title, setTitle] = useState('');
  const [modality, setModality] = useState<Modality | null>(null);
  const [locationName, setLocationName] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [locationUrl, setLocationUrl] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [scheduledAt, setScheduledAt] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    return d;
  });
  const [minPlayers, setMinPlayers] = useState('');
  const [maxPlayers, setMaxPlayers] = useState('');
  const [levelFilter, setLevelFilter] = useState<PlayerLevel | null>(null);
  const [costPerPlayer, setCostPerPlayer] = useState('');
  const [pixKey, setPixKey] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [confirmationDeadline, setConfirmationDeadline] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(8, 0, 0, 0);
    return d;
  });
  const [cancelDeadlineHours, setCancelDeadlineHours] = useState('2');

  const obtainLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permissão negada',
          'Habilite a localização nas configurações.',
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLatitude(String(pos.coords.latitude));
      setLongitude(String(pos.coords.longitude));
    } catch {
      Alert.alert('Erro', 'Não foi possível obter sua localização.');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Preencher localização automaticamente no mount
  useEffect(() => {
    void obtainLocation();
  }, []);

  const handleModalityChange = (value: string) => {
    const mod = value as Modality;
    setModality(mod);
    const base = MODALITY_MIN_PLAYERS[mod];
    if (base) {
      setMinPlayers(String(base));
      setMaxPlayers(String(base + 2));
    }
  };

  const handleLevelChange = (value: string) => {
    setLevelFilter(value === '' ? null : (value as PlayerLevel));
  };

  const validate = (): string | null => {
    if (!modality) return 'Selecione a modalidade.';
    if (!locationName.trim()) return 'Informe o nome do local.';
    if (!locationAddress.trim()) return 'Informe o endereço.';
    if (!latitude || !longitude)
      return 'Localização não obtida. Toque em "Usar minha localização".';
    if (
      !minPlayers ||
      parseInt(minPlayers, 10) < (MODALITY_MIN_PLAYERS[modality] ?? 1)
    )
      return `Min. jogadores para ${MODALITY_LABELS[modality]} é ${MODALITY_MIN_PLAYERS[modality]}.`;
    if (!maxPlayers || parseInt(maxPlayers, 10) < parseInt(minPlayers, 10))
      return 'Max. jogadores deve ser >= min. jogadores.';
    if (confirmationDeadline >= scheduledAt)
      return 'Prazo de confirmação deve ser antes da data da partida.';
    if (whatsappUrl && !whatsappUrl.startsWith('https://chat.whatsapp.com/'))
      return 'Link do WhatsApp deve começar com https://chat.whatsapp.com/';
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      Alert.alert('Verifique os dados', validationError);
      return;
    }

    setIsLoading(true);

    try {
      const cost = costPerPlayer ? parseFloat(costPerPlayer) : undefined;

      const result = await matchService.create({
        modality: modality!,
        location_name: locationName.trim(),
        location_address: locationAddress.trim(),
        ...(locationUrl ? { location_url: locationUrl.trim() } : {}),
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        scheduled_at: scheduledAt.toISOString(),
        min_players: parseInt(minPlayers, 10),
        max_players: parseInt(maxPlayers, 10),
        ...(levelFilter ? { level_filter: levelFilter } : {}),
        ...(cost && cost > 0 ? { cost_per_player: cost } : {}),
        ...(cost && cost > 0 && pixKey ? { pix_key: pixKey.trim() } : {}),
        ...(whatsappUrl ? { whatsapp_group_url: whatsappUrl.trim() } : {}),
        confirmation_deadline: confirmationDeadline.toISOString(),
        cancel_deadline_hours: parseInt(cancelDeadlineHours, 10) || 2,
        ...(title.trim() ? { title: title.trim() } : {}),
      });

      router.replace(`/match/${result.id}`);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } }).response
          ?.data?.message ?? 'Erro ao criar partida. Tente novamente.';
      Alert.alert('Erro', message);
    } finally {
      setIsLoading(false);
    }
  };

  const cost = parseFloat(costPerPlayer);
  const showPix = !isNaN(cost) && cost > 0;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.label}>Título (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Vôlei da quinta"
        value={title}
        onChangeText={setTitle}
        editable={!isLoading}
      />

      <Text style={styles.label}>Modalidade *</Text>
      <ChipSelect
        options={MODALITY_OPTIONS}
        selected={modality ? [modality] : []}
        onToggle={handleModalityChange}
      />

      <LocationFields
        locationName={locationName}
        locationAddress={locationAddress}
        locationUrl={locationUrl}
        latitude={latitude}
        longitude={longitude}
        isLoadingLocation={isLoadingLocation}
        onChangeLocationName={setLocationName}
        onChangeLocationAddress={setLocationAddress}
        onChangeLocationUrl={setLocationUrl}
        onUseCurrentLocation={() => void obtainLocation()}
        disabled={isLoading}
      />

      <DateTimeFields
        scheduledAt={scheduledAt}
        confirmationDeadline={confirmationDeadline}
        onChangeScheduledAt={setScheduledAt}
        onChangeConfirmationDeadline={setConfirmationDeadline}
        disabled={isLoading}
      />

      <View style={styles.row}>
        <View style={styles.halfField}>
          <Text style={styles.label}>Min. jogadores *</Text>
          <TextInput
            style={styles.input}
            value={minPlayers}
            onChangeText={setMinPlayers}
            keyboardType="number-pad"
            editable={!isLoading}
          />
        </View>
        <View style={styles.halfField}>
          <Text style={styles.label}>Max. jogadores *</Text>
          <TextInput
            style={styles.input}
            value={maxPlayers}
            onChangeText={setMaxPlayers}
            keyboardType="number-pad"
            editable={!isLoading}
          />
        </View>
      </View>

      <Text style={styles.label}>Nível (opcional)</Text>
      <ChipSelect
        options={LEVEL_OPTIONS}
        selected={levelFilter ? [levelFilter] : ['']}
        onToggle={handleLevelChange}
      />

      <Text style={styles.label}>Custo por jogador (R$)</Text>
      <TextInput
        style={styles.input}
        placeholder="Gratuita"
        value={costPerPlayer}
        onChangeText={setCostPerPlayer}
        keyboardType="decimal-pad"
        editable={!isLoading}
      />

      {showPix && (
        <>
          <Text style={styles.label}>Chave Pix</Text>
          <TextInput
            style={styles.input}
            placeholder="CPF, telefone, email ou chave aleatória"
            value={pixKey}
            onChangeText={setPixKey}
            autoCapitalize="none"
            editable={!isLoading}
          />
        </>
      )}

      <Text style={styles.label}>Grupo WhatsApp (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="https://chat.whatsapp.com/..."
        value={whatsappUrl}
        onChangeText={setWhatsappUrl}
        keyboardType="url"
        autoCapitalize="none"
        editable={!isLoading}
      />

      <Text style={styles.label}>Horas para cancelar sem furo</Text>
      <TextInput
        style={styles.input}
        placeholder="2"
        value={cancelDeadlineHours}
        onChangeText={setCancelDeadlineHours}
        keyboardType="number-pad"
        editable={!isLoading}
      />

      <TouchableOpacity
        style={[styles.submitButton, isLoading && styles.buttonDisabled]}
        onPress={() => void handleSubmit()}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Criar Partida</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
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
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  submitButton: {
    marginTop: 32,
    height: 52,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '600',
  },
});
