import { Text, View, StyleSheet } from 'react-native';
import { useColors, typography, spacing } from '../../theme';

interface Props {
  /** 0..1 */
  value: number;
  size?: 'xl' | 'l' | 'm' | 's';
  fractionDigits?: number;
}

/**
 * The headline confidence numeral. Mono font, tabular.
 * No label, no decoration — the bar and the band do the talking.
 */
export function ConfidenceNumeral({ value, size = 'xl', fractionDigits = 2 }: Props) {
  const colors = useColors();
  const pct = Math.round(value * 1000) / 10; // one decimal but keep two digits
  const display = pct.toFixed(fractionDigits);

  const styleBySize = {
    xl: typography.numXL,
    l: typography.numL,
    m: typography.numM,
    s: typography.numS,
  } as const;

  return (
    <View style={styles.row}>
      <Text style={[styleBySize[size], { color: colors.ink, fontVariant: ['tabular-nums'] as const }]}>{display}</Text>
      <Text style={[styleBySize[size], { color: colors.inkMute, marginLeft: spacing.xs, fontVariant: ['tabular-nums'] as const }]}>%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
});
