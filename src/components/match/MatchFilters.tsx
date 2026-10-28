import { View, Text, StyleSheet } from 'react-native';
import { ChipSelect } from '../ui/ChipSelect';
import { Colors } from '../../constants/colors';
import { PlayerLevel } from '../../constants/enums';
import { LEVEL_LABELS } from '../../constants/labels';

const LEVEL_OPTIONS = [
  { label: 'Todos', value: '' },
  ...Object.entries(LEVEL_LABELS).map(([value, label]) => ({ label, value })),
];

const RADIUS_OPTIONS = [5, 10, 15, 25, 50].map((km) => ({
  label: `${km}km`,
  value: String(km),
}));

interface MatchFiltersProps {
  level: PlayerLevel | null;
  radiusKm: number;
  onLevelChange: (level: PlayerLevel | null) => void;
  onRadiusChange: (radiusKm: number) => void;
}

// Filtros da Home: nível (seleção única, "Todos" = sem filtro) e raio.
export function MatchFilters({
  level,
  radiusKm,
  onLevelChange,
  onRadiusChange,
}: MatchFiltersProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nível</Text>
      <ChipSelect
        options={LEVEL_OPTIONS}
        selected={[level ?? '']}
        onToggle={(value) =>
          onLevelChange(value === '' ? null : (value as PlayerLevel))
        }
      />
      <Text style={[styles.label, styles.labelSpacing]}>Raio</Text>
      <ChipSelect
        options={RADIUS_OPTIONS}
        selected={[String(radiusKm)]}
        onToggle={(value) => onRadiusChange(parseInt(value, 10))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  labelSpacing: {
    marginTop: 12,
  },
});
