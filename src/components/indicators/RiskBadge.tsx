import { Text, View, StyleSheet } from 'react-native';
import { useColors, typography, spacing } from '../../theme';
import { useT } from '@/i18n';
import { RiskLevel } from '../../types';

interface Props {
  level: RiskLevel;
  severityPct: number;
}

export function RiskBadge({ level, severityPct }: Props) {
  const colors = useColors();
  const t = useT();
  const color = COLOR(level, colors);
  const label = LABEL(level, t);

  return (
    <View style={styles.row}>
      <View style={styles.label}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={[styles.labelText, { color, fontVariant: ['tabular-nums'] as const }]}>{label}</Text>
      </View>
      <View style={[styles.bar, { backgroundColor: colors.bandTrack }]}>
        <View style={[styles.barFill, { width: `${severityPct}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.pct, { color: colors.ink, fontVariant: ['tabular-nums'] as const }]}>
        {String(severityPct).padStart(2, '0')}
        <Text style={[styles.pctUnit, { color: colors.inkMute }]}>%</Text>
      </Text>
    </View>
  );
}

function COLOR(level: RiskLevel, colors: ReturnType<typeof useColors>): string {
  switch (level) {
    case 'low':
      return colors.statusHigh;
    case 'medium':
      return colors.statusModerate;
    case 'high':
      return colors.statusLow;
    case 'severe':
      return colors.statusSevere;
  }
}

function LABEL(level: RiskLevel, t: ReturnType<typeof useT>): string {
  switch (level) {
    case 'low':
      return t('risk.lowShort');
    case 'medium':
      return t('risk.mediumShort');
    case 'high':
      return t('risk.highShort');
    case 'severe':
      return t('risk.severeShort');
  }
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 78,
  },
  dot: {
    width: 6,
    height: 6,
    marginRight: spacing.sm,
  },
  labelText: {
    ...typography.micro,
  },
  bar: {
    flex: 1,
    height: 2,
  },
  barFill: {
    height: 2,
  },
  pct: {
    ...typography.numM,
    minWidth: 56,
    textAlign: 'right',
  },
  pctUnit: {
    ...typography.numS,
  },
});
