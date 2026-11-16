import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Colors } from '../../constants/colors';
import { IMatchPlayer } from '../../types/match.types';
import { SkillVote, ConductVote } from '../../constants/enums';
import { useRatingStore } from '../../stores/rating.store';
import { getConfirmedPlayers } from '../../utils/match';

interface RatingSectionProps {
  matchId: string;
  players: IMatchPlayer[];
  currentUserId: string;
}

interface PlayerVote {
  skill?: SkillVote;
  conduct?: ConductVote;
}

const SKILL_OPTIONS: { label: string; value: SkillVote }[] = [
  { label: 'Abaixo', value: SkillVote.BELOW },
  { label: 'Equilibrado', value: SkillVote.BALANCED },
  { label: 'Acima', value: SkillVote.ABOVE },
];

const CONDUCT_OPTIONS: { label: string; value: ConductVote }[] = [
  { label: '👍', value: ConductVote.UP },
  { label: '👎', value: ConductVote.DOWN },
];

// Seção de avaliações pós-partida.
// Estado de votos é LOCAL (Map por jogador) — não vai para a store.
export function RatingSection({
  matchId,
  players,
  currentUserId,
}: RatingSectionProps) {
  const { hasRated, submitRating } = useRatingStore();

  // Estado local de votos em rascunho por jogador
  const [votes, setVotes] = useState<Map<string, PlayerVote>>(new Map());
  const [submitting, setSubmitting] = useState<Set<string>>(new Set());

  const eligiblePlayers = getConfirmedPlayers(players).filter(
    (p) => p.user.id !== currentUserId,
  );

  if (eligiblePlayers.length === 0) return null;

  const setVote = (
    userId: string,
    key: keyof PlayerVote,
    value: SkillVote | ConductVote,
  ) => {
    setVotes((prev) => {
      const next = new Map(prev);
      next.set(userId, { ...next.get(userId), [key]: value });
      return next;
    });
  };

  const handleSubmit = async (player: IMatchPlayer) => {
    const vote = votes.get(player.user.id);
    if (!vote?.skill || !vote?.conduct) {
      Alert.alert('Avaliação incompleta', 'Selecione o nível e a conduta.');
      return;
    }

    setSubmitting((prev) => new Set(prev).add(player.user.id));
    try {
      await submitRating(matchId, {
        rated_id: player.user.id,
        skill_vote: vote.skill,
        conduct_vote: vote.conduct,
      });
    } catch {
      // Alert já exibido pelo submitRating — apenas limpar estado de loading
    } finally {
      setSubmitting((prev) => {
        const next = new Set(prev);
        next.delete(player.user.id);
        return next;
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Avaliar jogadores</Text>
      <Text style={styles.subheader}>
        Avaliações são anônimas e ficam abertas por 24h após a partida.
      </Text>

      {eligiblePlayers.map((player) => {
        const alreadyRated = hasRated(player.user.id);
        const vote = votes.get(player.user.id);
        const isSubmitting = submitting.has(player.user.id);

        return (
          <View key={player.user.id} style={styles.playerSection}>
            <Text style={styles.playerName}>{player.user.name}</Text>

            {alreadyRated ? (
              <Text style={styles.ratedText}>Avaliado ✓</Text>
            ) : (
              <>
                <Text style={styles.voteLabel}>Habilidade</Text>
                <View style={styles.chips}>
                  {SKILL_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt.value}
                      style={[
                        styles.chip,
                        vote?.skill === opt.value && styles.chipSelected,
                      ]}
                      onPress={() =>
                        setVote(player.user.id, 'skill', opt.value)
                      }
                    >
                      <Text
                        style={[
                          styles.chipText,
                          vote?.skill === opt.value && styles.chipTextSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.voteLabel}>Conduta</Text>
                <View style={styles.chips}>
                  {CONDUCT_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt.value}
                      style={[
                        styles.chip,
                        vote?.conduct === opt.value && styles.chipSelected,
                      ]}
                      onPress={() =>
                        setVote(player.user.id, 'conduct', opt.value)
                      }
                    >
                      <Text
                        style={[
                          styles.chipText,
                          vote?.conduct === opt.value &&
                            styles.chipTextSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    (!vote?.skill || !vote?.conduct || isSubmitting) &&
                      styles.submitDisabled,
                  ]}
                  onPress={() => void handleSubmit(player)}
                  disabled={!vote?.skill || !vote?.conduct || isSubmitting}
                >
                  <Text style={styles.submitText}>
                    {isSubmitting ? 'Enviando...' : 'Avaliar'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    padding: 16,
    marginBottom: 8,
  },
  header: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  subheader: {
    fontSize: 13,
    color: Colors.textMuted,
    marginBottom: 16,
  },
  playerSection: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 14,
    marginTop: 6,
  },
  playerName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  ratedText: {
    fontSize: 14,
    color: Colors.success,
    fontWeight: '500',
  },
  voteLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  chipTextSelected: {
    color: Colors.white,
    fontWeight: '600',
  },
  submitButton: {
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  submitDisabled: {
    opacity: 0.4,
  },
  submitText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
});
