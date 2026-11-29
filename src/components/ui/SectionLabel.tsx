import { View, Text, StyleSheet } from 'react-native';
import { useColors } from '../../theme';

interface Props {
  children: string;
  eyebrow?: string;
}

/**
 * Left-aligned section header.
 */
export function SectionLabel({ children, eyebrow }: Props) {
  const colors = useColors();
  return (
    <View style={styles.container}>
      {eyebrow ? (
        <Text style={[styles.eyebrow, { color: colors.inkMute }]}>{eyebrow}</Text>
      ) : null}
      <Text style={[styles.label, { color: colors.inkMute }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
