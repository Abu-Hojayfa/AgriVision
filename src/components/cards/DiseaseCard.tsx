import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Diagnosis } from '../../types';
import { ConfidenceBar } from '../indicators/ConfidenceBar';
import { ConfidenceNumeral } from '../indicators/ConfidenceNumeral';

interface Props {
  diagnosis: Diagnosis;
  onPress?: () => void;
  /** Show as a hero card (used on result screen) or compact (used in history). */
  variant?: 'hero' | 'compact';
}

const BAND_COLOR = {
  high: colors.statusHigh,
  moderate: colors.statusModerate,
  low: colors.statusLow,
  insufficient: colors.statusInsufficient,
};

export function DiseaseCard({ diagnosis, onPress, variant = 'compact' }: Props) {
  const bandColor = BAND_COLOR[diagnosis.confidenceBand];
  const cardStyle = [
    styles.card,
    variant === 'hero' ? styles.heroCard : styles.compactCard,
  ];

  return (
    <View style={cardStyle}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.crop}>{diagnosis.crop.toUpperCase()}</Text>
          <Text style={styles.disease}>{diagnosis.diseaseName}</Text>
          {diagnosis.diseaseScientific ? (
            <Text style={styles.scientific}>{diagnosis.diseaseScientific}</Text>
          ) : null}
        </View>
        <View style={styles.headerRight}>
          <ConfidenceNumeral value={diagnosis.confidenceScore} size={variant === 'hero' ? 'l' : 'm'} />
        </View>
      </View>

      <ConfidenceBar value={diagnosis.confidenceScore} fill={bandColor} />

      <View style={styles.meta}>
        <Text style={styles.metaItem}>{formatDate(diagnosis.capturedAt)}</Text>
        <Text style={styles.metaDivider}>·</Text>
        <Text style={styles.metaItem}>{diagnosis.location}</Text>
        {variant === 'hero' ? (
          <>
            <Text style={styles.metaDivider}>·</Text>
            <Text style={styles.metaItem}>
              SEV {diagnosis.severityPct == null ? '—' : `${diagnosis.severityPct}%`}
            </Text>
          </>
        ) : null}
        {onPress ? (
          <Pressable
            onPress={onPress}
            style={styles.tapTarget}
            accessibilityRole="button"
            accessibilityLabel={`Open ${diagnosis.diseaseName} on ${diagnosis.crop}`}
          />
        ) : null}
      </View>
    </View>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffH = (now.getTime() - d.getTime()) / (60 * 60 * 1000);
  if (diffH < 1) return `${Math.max(1, Math.round(diffH * 60))} min ago`;
  if (diffH < 24) return `${Math.round(diffH)} h ago`;
  const days = Math.round(diffH / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} d ago`;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paper,
    borderWidth: spacing.hairline,
    borderColor: colors.rule,
    padding: spacing.lg,
    position: 'relative',
  },
  heroCard: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  compactCard: {
    paddingVertical: spacing.lg,
  },
  tapTarget: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  headerLeft: {
    flex: 1,
    paddingRight: spacing.md,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  crop: {
    ...typography.micro,
    color: colors.inkMute,
    marginBottom: spacing.xs,
  },
  disease: {
    ...typography.title,
    color: colors.ink,
  },
  scientific: {
    ...typography.body,
    fontStyle: 'italic',
    color: colors.inkMute,
    marginTop: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  metaItem: {
    ...typography.numS,
    color: colors.inkMute,
    fontVariant: ['tabular-nums'],
  },
  metaDivider: {
    ...typography.numS,
    color: colors.inkMute,
    marginHorizontal: spacing.sm,
  },
});
