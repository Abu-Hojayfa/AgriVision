import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Icon } from '@/components/ui/Icon';

const CHECKS = [
  { title: 'tools.genuineC1', body: 'tools.genuineC1b', icon: 'numeric' },
  { title: 'tools.genuineC2', body: 'tools.genuineC2b', icon: 'calendar-clock-outline' },
  { title: 'tools.genuineC3', body: 'tools.genuineC3b', icon: 'shield-check-outline' },
  { title: 'tools.genuineC4', body: 'tools.genuineC4b', icon: 'tag-outline' },
  { title: 'tools.genuineC5', body: 'tools.genuineC5b', icon: 'storefront-outline' },
] as const;

export function GenuineProductScreen() {
  const colors = useColors();
  const t = useT();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.genuineEyebrow')} title={t('tools.genuineTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.intro, { color: colors.inkSoft }]}>{t('tools.genuineIntro')}</Text>
        {CHECKS.map((c, i) => (
          <View key={c.title} style={[styles.card, { borderColor: colors.rule }]}>
            <View style={[styles.numWrap, { backgroundColor: colors.paperDeep }]}>
              <Icon name={c.icon} size="lg" color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.ink }]}>
                {i + 1}. {t(c.title)}
              </Text>
              <Text style={[styles.body, { color: colors.inkSoft }]}>{t(c.body)}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  intro: { fontSize: 14, lineHeight: 20, marginBottom: 20 },
  card: {
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  numWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 15, fontWeight: '700' },
  body: { fontSize: 13, lineHeight: 19, marginTop: 4 },
});
