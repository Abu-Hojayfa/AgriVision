import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { RiskBadge } from '@/components/indicators/RiskBadge';
import { OUTBREAK_ALERTS } from '@/data/farmTools';

export function OutbreaksScreen() {
  const colors = useColors();
  const t = useT();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.outbreaksEyebrow')} title={t('tools.outbreaksTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.intro, { color: colors.inkSoft }]}>{t('tools.outbreaksIntro')}</Text>
        {OUTBREAK_ALERTS.map((a) => (
          <View key={a.id} style={[styles.card, { borderColor: colors.rule }]}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.disease, { color: colors.ink }]}>
                  {a.disease} · {a.crop}
                </Text>
                <Text style={[styles.meta, { color: colors.inkMute }]}>
                  {a.area} · {a.distanceKm} {t('tools.kmAway')} · {a.reports}{' '}
                  {t('tools.outbreaksReports')} · {a.daysAgo} {t('tools.outbreaksDaysAgo')}
                </Text>
              </View>
              <RiskBadge
                level={a.risk}
                severityPct={a.risk === 'severe' ? 85 : a.risk === 'high' ? 65 : 40}
              />
            </View>
            <Text style={[styles.advice, { color: colors.inkSoft }]}>{a.advice}</Text>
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
  card: { borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 12 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  disease: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  advice: { fontSize: 13, lineHeight: 19, marginTop: 10 },
});
