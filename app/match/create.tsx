import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { Colors } from '../../src/constants/colors';
import { DEMO_COORDS, IS_DEMO_MODE } from '../../src/config/demo';
import { LoadingButton } from '../../src/components/ui/LoadingButton';
import { FormField } from '../../src/components/ui/FormField';
import * as matchService from '../../src/services/match.service';
import { extractApiError } from '../../src/utils/error';
import {
  buildCreateMatchPayload,
  initialMatchForm,
  MatchFormValues,
  validateMatchForm,
} from '../../src/utils/match-form';
import { ChipSelect } from '../../src/components/ui/ChipSelect';
import { LocationFields } from '../../src/components/match/LocationFields';
import { DateTimeFields } from '../../src/components/match/DateTimeFields';
import { MatchExtrasFields } from '../../src/components/match/MatchExtrasFields';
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

type Coords = { latitude: number; longitude: number };

// Pede permissão e lê a posição atual. Avisa o usuário e devolve null se falhar.
async function readCurrentLocation(): Promise<Coords | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão negada',
        'Habilite a localização nas configurações ou tente novamente.',
      );
      return null;
    }
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
  } catch {
    Alert.alert('Erro', 'Não foi possível obter sua localização.');
    return null;
  }
}

// Tela de criação de partida.
// Validação e montagem do payload ficam em utils/match-form (testadas).
// Subcomponentes extraídos: LocationFields, DateTimeFields.
export default function CreateMatchScreen() {
  const router = useRouter();
  const headerHeight = useHeaderHeight();
  const [isLoading, setIsLoading] = useState(false);
  // Fora do modo demo, a localização é buscada no mount: começa carregando
  const [isLoadingLocation, setIsLoadingLocation] = useState(!IS_DEMO_MODE);
  const [form, setForm] = useState<MatchFormValues>(() => {
    const initial = initialMatchForm();
    return IS_DEMO_MODE
      ? {
          ...initial,
          latitude: String(DEMO_COORDS.latitude),
          longitude: String(DEMO_COORDS.longitude),
        }
      : initial;
  });

  // Setter por campo: field('title') devolve o onChange do campo
  const field =
    <K extends keyof MatchFormValues>(key: K) =>
    (value: MatchFormValues[K]) =>
      setForm((prev) => ({ ...prev, [key]: value }));

  const applyCoords = (coords: Coords | null) => {
    if (!coords) return;
    setForm((prev) => ({
      ...prev,
      latitude: String(coords.latitude),
      longitude: String(coords.longitude),
    }));
  };

  // Botão "usar localização atual"
  const obtainLocation = () => {
    if (IS_DEMO_MODE) {
      applyCoords(DEMO_COORDS);
      return;
    }
    setIsLoadingLocation(true);
    void readCurrentLocation()
      .then(applyCoords)
      .finally(() => setIsLoadingLocation(false));
  };

  // Preencher localização automaticamente no mount (estado só muda no callback)
  useEffect(() => {
    if (IS_DEMO_MODE) return;
    let active = true;
    void readCurrentLocation()
      .then((coords) => {
        if (!active || !coords) return;
        setForm((prev) => ({
          ...prev,
          latitude: String(coords.latitude),
          longitude: String(coords.longitude),
        }));
      })
      .finally(() => {
        if (active) setIsLoadingLocation(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Ao escolher a modalidade, sugere mínimo da modalidade e 2 reservas
  const handleModalityChange = (value: string) => {
    const modality = value as Modality;
    const base = MODALITY_MIN_PLAYERS[modality];
    setForm((prev) => ({
      ...prev,
      modality,
      minPlayers: String(base),
      maxPlayers: String(base + 2),
    }));
  };

  const handleSubmit = async () => {
    const validationError = validateMatchForm(form);
    if (validationError) {
      Alert.alert('Verifique os dados', validationError);
      return;
    }

    setIsLoading(true);
    try {
      const result = await matchService.create(buildCreateMatchPayload(form));
      router.replace(`/match/${result.id}`);
    } catch (error) {
      Alert.alert('Erro', extractApiError(error, 'Erro ao criar partida'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <FormField
          label="Título (opcional)"
          placeholder="Ex: Vôlei da quinta"
          value={form.title}
          onChangeText={field('title')}
          editable={!isLoading}
        />

        <Text style={styles.label}>Modalidade *</Text>
        <ChipSelect
          options={MODALITY_OPTIONS}
          selected={form.modality ? [form.modality] : []}
          onToggle={handleModalityChange}
        />

        <LocationFields
          locationName={form.locationName}
          locationAddress={form.locationAddress}
          locationUrl={form.locationUrl}
          latitude={form.latitude}
          longitude={form.longitude}
          isLoadingLocation={isLoadingLocation}
          onChangeLocationName={field('locationName')}
          onChangeLocationAddress={field('locationAddress')}
          onChangeLocationUrl={field('locationUrl')}
          onUseCurrentLocation={obtainLocation}
          disabled={isLoading}
        />

        <DateTimeFields
          scheduledAt={form.scheduledAt}
          confirmationDeadline={form.confirmationDeadline}
          onChangeScheduledAt={field('scheduledAt')}
          onChangeConfirmationDeadline={field('confirmationDeadline')}
          disabled={isLoading}
        />

        <View style={styles.row}>
          <FormField
            half
            label="Mín. jogadores *"
            value={form.minPlayers}
            onChangeText={field('minPlayers')}
            keyboardType="number-pad"
            editable={!isLoading}
          />
          <FormField
            half
            label="Máx. jogadores *"
            value={form.maxPlayers}
            onChangeText={field('maxPlayers')}
            keyboardType="number-pad"
            editable={!isLoading}
          />
        </View>

        <Text style={styles.label}>Nível (opcional)</Text>
        <ChipSelect
          options={LEVEL_OPTIONS}
          selected={[form.levelFilter ?? '']}
          onToggle={(value) =>
            field('levelFilter')(value === '' ? null : (value as PlayerLevel))
          }
        />

        <MatchExtrasFields
          costPerPlayer={form.costPerPlayer}
          pixKey={form.pixKey}
          whatsappUrl={form.whatsappUrl}
          cancelDeadlineHours={form.cancelDeadlineHours}
          onChange={(key, value) => field(key)(value)}
          disabled={isLoading}
        />

        <LoadingButton
          title="Criar Partida"
          onPress={() => void handleSubmit()}
          isLoading={isLoading}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
  row: {
    flexDirection: 'row',
    gap: 12,
  },
});
