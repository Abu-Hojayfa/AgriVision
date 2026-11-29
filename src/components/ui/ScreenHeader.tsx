import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useColors } from '../../theme';
import { Icon } from './Icon';

interface Props {
  eyebrow: string;
  title: string;
}

/**
 * Shared top bar for stack (non-tab) tool screens: back chevron, eyebrow,
 * title. Matches the scan screen's bar so every tool feels like one app.
 */
export function ScreenHeader({ eyebrow, title }: Props) {
  const router = useRouter();
  const colors = useColors();

  return (
    <View style={[styles.bar, { borderBottomColor: colors.rule }]}>
      <Pressable
        onPress={() => router.back()}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={[styles.backBtn, { backgroundColor: colors.paperDeep }]}
      >
        <Icon name="chevron-left" size="lg" color={colors.accent} />
      </Pressable>
      <View style={styles.titles}>
        <Text style={[styles.eyebrow, { color: colors.accent }]}>{eyebrow}</Text>
        <Text style={[styles.title, { color: colors.ink }]} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <View style={{ width: 40 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: { flex: 1 },
  // Type spec (app-wide): page eyebrow = 11/700, ls 1, accent;
  // tab-root titles = 22/800; stack titles (here) = 20/700.
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: { fontSize: 20, fontWeight: '700', marginTop: 1 },
});
