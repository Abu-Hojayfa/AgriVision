import { Text, View, StyleSheet } from 'react-native';
import { useT } from '@/i18n';
import { useColors, type Palette } from '../../theme';
import { ConfidenceBand, RiskLevel } from '../../types';

interface Props {
  kind: 'confidence' | 'risk';
  value: ConfidenceBand | RiskLevel;
}

/**
 * Rounded pill badge — tinted background with matching text.
 * Colors derive from the active palette's status colors so the pill
 * stays legible in both light and dark themes.
 */
export function StatusPill({ kind, value }: Props) {
  const t = useT();
  const colors = useColors();

  const config =
    kind === 'confidence'
      ? CONFIDENCE_CONFIG(value as ConfidenceBand, t, colors)
      : RISK_CONFIG(value as RiskLevel, t, colors);

  return (
    <View style={[styles.pill, { backgroundColor: config.bg }]}>
      <View style={[styles.dot, { backgroundColor: config.dot }]} />
      <Text style={[styles.label, { color: config.dot }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});

function CONFIDENCE_CONFIG(
  value: ConfidenceBand,
  t: ReturnType<typeof useT>,
  colors: Palette,
): { label: string; dot: string; bg: string } {
  switch (value) {
    case 'high':
      return { label: t('confidence.high'), dot: colors.statusHigh, bg: colors.statusHigh + '1F' };
    case 'moderate':
      return { label: t('confidence.moderate'), dot: colors.statusModerate, bg: colors.statusModerate + '1F' };
    case 'low':
      return { label: t('confidence.low'), dot: colors.statusLow, bg: colors.statusLow + '1F' };
    case 'insufficient':
      return { label: t('confidence.insufficient'), dot: colors.statusInsufficient, bg: colors.statusInsufficient + '1F' };
  }
}

function RISK_CONFIG(
  value: RiskLevel,
  t: ReturnType<typeof useT>,
  colors: Palette,
): { label: string; dot: string; bg: string } {
  switch (value) {
    case 'low':
      return { label: t('risk.low'), dot: colors.statusHigh, bg: colors.statusHigh + '1F' };
    case 'medium':
      return { label: t('risk.medium'), dot: colors.statusModerate, bg: colors.statusModerate + '1F' };
    case 'high':
      return { label: t('risk.high'), dot: colors.statusLow, bg: colors.statusLow + '1F' };
    case 'severe':
      return { label: t('risk.severe'), dot: colors.statusSevere, bg: colors.statusSevere + '1F' };
  }
}
