import {
  View,
  Text,
  TextInput,
  TextInputProps,
  StyleSheet,
} from 'react-native';
import { Colors } from '../../constants/colors';

interface FormFieldProps extends TextInputProps {
  label: string;
  // Ocupa metade da linha (usar dois FormField dentro de uma View row)
  half?: boolean;
}

// Rótulo + campo de texto no padrão visual dos formulários do app.
export function FormField({
  label,
  half,
  style,
  ...inputProps
}: FormFieldProps) {
  return (
    <View style={half ? styles.half : undefined}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor={Colors.textMuted}
        accessibilityLabel={label}
        {...inputProps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  half: {
    flex: 1,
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
});
