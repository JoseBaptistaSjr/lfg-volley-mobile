import { FormField } from '../ui/FormField';
import { parseMoney } from '../../utils/match-form';

type ExtrasKey =
  'costPerPlayer' | 'pixKey' | 'whatsappUrl' | 'cancelDeadlineHours';

interface MatchExtrasFieldsProps {
  costPerPlayer: string;
  pixKey: string;
  whatsappUrl: string;
  cancelDeadlineHours: string;
  onChange: (key: ExtrasKey, value: string) => void;
  disabled?: boolean;
}

// Seção "pagamento e regras" do formulário de partida.
// A chave Pix só aparece quando a partida tem custo.
export function MatchExtrasFields({
  costPerPlayer,
  pixKey,
  whatsappUrl,
  cancelDeadlineHours,
  onChange,
  disabled,
}: MatchExtrasFieldsProps) {
  const cost = parseMoney(costPerPlayer);
  const showPix = cost !== null && cost > 0;

  return (
    <>
      <FormField
        label="Custo por jogador (R$)"
        placeholder="Gratuita"
        value={costPerPlayer}
        onChangeText={(v) => onChange('costPerPlayer', v)}
        keyboardType="decimal-pad"
        editable={!disabled}
      />

      {showPix && (
        <FormField
          label="Chave Pix"
          placeholder="CPF, telefone, email ou chave aleatória"
          value={pixKey}
          onChangeText={(v) => onChange('pixKey', v)}
          autoCapitalize="none"
          editable={!disabled}
        />
      )}

      <FormField
        label="Grupo WhatsApp (opcional)"
        placeholder="https://chat.whatsapp.com/..."
        value={whatsappUrl}
        onChangeText={(v) => onChange('whatsappUrl', v)}
        keyboardType="url"
        autoCapitalize="none"
        editable={!disabled}
      />

      <FormField
        label="Horas para cancelar sem furo"
        placeholder="2"
        value={cancelDeadlineHours}
        onChangeText={(v) => onChange('cancelDeadlineHours', v)}
        keyboardType="number-pad"
        editable={!disabled}
      />
    </>
  );
}
