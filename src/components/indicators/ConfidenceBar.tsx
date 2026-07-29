import { View, StyleSheet } from 'react-native';
import { useColors, spacing } from '../../theme';

interface Props {
  /** 0..1 */
  value: number;
  height?: number;
  track?: boolean;
  /** Optional accent color override. Defaults to ink for a muted diagnostic look. */
  fill?: string;
}

/**
 * A bare measurement bar. No rounding, no shadow, no label.
 * Used under confidence numbers and in disease cards.
 */
export function ConfidenceBar({ value, height = 2, track = true, fill }: Props) {
  const colors = useColors();
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <View
      style={[
        styles.outer,
        { height },
        track && { backgroundColor: colors.bandTrack },
      ]}
    >
      <View
        style={{
          width: `${clamped * 100}%`,
          height,
          backgroundColor: fill ?? colors.ink,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: '100%',
    overflow: 'hidden',
  },
});

export const _hairline = spacing.hairline;
