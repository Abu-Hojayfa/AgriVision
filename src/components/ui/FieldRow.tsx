import { Text, View, StyleSheet } from 'react-native';
import { useColors } from '../../theme';

interface Props {
  label: string;
  value: string;
  mono?: boolean;
  stacked?: boolean;
  divider?: boolean;
}

/**
 * Clean definition-list row. Used for metadata in result/settings screens.
 * Colors come from the active palette so rows follow light/dark theme.
 */
export function FieldRow({ label, value, mono = false, stacked = false, divider = true }: Props) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.row,
        divider && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.rule },
      ]}
    >
      <View style={stacked ? styles.stacked : styles.inline}>
        <Text style={[styles.label, { color: colors.inkMute }]}>{label}</Text>
        <Text
          style={[
            styles.value,
            { color: colors.ink },
            mono && styles.mono,
          ]}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 12,
  },
  inline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stacked: {
    flexDirection: 'column',
    gap: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  mono: {
    fontFamily: 'monospace',
  },
});
