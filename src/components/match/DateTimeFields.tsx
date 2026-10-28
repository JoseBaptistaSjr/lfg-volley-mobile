import { Colors } from '../../constants/colors';
import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { formatMatchDate } from '../../utils/date';

interface DateTimeFieldsProps {
  scheduledAt: Date;
  confirmationDeadline: Date;
  onChangeScheduledAt: (date: Date) => void;
  onChangeConfirmationDeadline: (date: Date) => void;
  disabled?: boolean;
}

// Campos de data/hora para o formulário de criação de partida.
// Trata diferença de comportamento entre iOS (inline) e Android (dialog).
export function DateTimeFields({
  scheduledAt,
  confirmationDeadline,
  onChangeScheduledAt,
  onChangeConfirmationDeadline,
  disabled,
}: DateTimeFieldsProps) {
  const [showScheduledDate, setShowScheduledDate] = useState(false);
  const [showScheduledTime, setShowScheduledTime] = useState(false);
  const [showDeadlineDate, setShowDeadlineDate] = useState(false);
  const [showDeadlineTime, setShowDeadlineTime] = useState(false);

  const handleScheduledDate = (_: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowScheduledDate(false);
    if (date) {
      const updated = new Date(scheduledAt);
      updated.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      onChangeScheduledAt(updated);
      if (Platform.OS === 'android') setShowScheduledTime(true);
    }
  };

  const handleScheduledTime = (_: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowScheduledTime(false);
    if (date) {
      const updated = new Date(scheduledAt);
      updated.setHours(date.getHours(), date.getMinutes());
      onChangeScheduledAt(updated);
    }
  };

  const handleDeadlineDate = (_: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowDeadlineDate(false);
    if (date) {
      const updated = new Date(confirmationDeadline);
      updated.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      onChangeConfirmationDeadline(updated);
      if (Platform.OS === 'android') setShowDeadlineTime(true);
    }
  };

  const handleDeadlineTime = (_: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowDeadlineTime(false);
    if (date) {
      const updated = new Date(confirmationDeadline);
      updated.setHours(date.getHours(), date.getMinutes());
      onChangeConfirmationDeadline(updated);
    }
  };

  return (
    <View>
      <Text style={styles.label}>Data e hora da partida *</Text>
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setShowScheduledDate(true)}
        disabled={disabled}
      >
        <Text style={styles.dateButtonText}>
          {formatMatchDate(scheduledAt.toISOString())}
        </Text>
      </TouchableOpacity>

      {showScheduledDate && (
        <DateTimePicker
          value={scheduledAt}
          mode="date"
          minimumDate={new Date()}
          onChange={handleScheduledDate}
        />
      )}
      {showScheduledTime && (
        <DateTimePicker
          value={scheduledAt}
          mode="time"
          onChange={handleScheduledTime}
        />
      )}

      <Text style={styles.label}>Prazo de confirmação *</Text>
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setShowDeadlineDate(true)}
        disabled={disabled}
      >
        <Text style={styles.dateButtonText}>
          {formatMatchDate(confirmationDeadline.toISOString())}
        </Text>
      </TouchableOpacity>

      {showDeadlineDate && (
        <DateTimePicker
          value={confirmationDeadline}
          mode="date"
          maximumDate={scheduledAt}
          onChange={handleDeadlineDate}
        />
      )}
      {showDeadlineTime && (
        <DateTimePicker
          value={confirmationDeadline}
          mode="time"
          onChange={handleDeadlineTime}
        />
      )}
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
  dateButton: {
    height: 44,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  dateButtonText: {
    fontSize: 15,
    color: Colors.textPrimary,
  },
});
