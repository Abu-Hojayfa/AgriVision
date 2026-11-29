import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT, useI18n } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { RiskBadge } from '@/components/indicators/RiskBadge';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SEASONAL_RISKS, type SeasonalRisk } from '@/data/seasonalWatch';

/**
 * Seasonal disease watch — computed from the real calendar.
 * Entries whose risk window contains the current month are shown as
 * "this season"; the rest are listed as year-round awareness. These are
 * standard Bangladesh crop-calendar risk windows, not live reports —
 * the intro copy says exactly that.
 */
export function OutbreaksScreen() {
  const colors = useColors();
  const t = useT();
  const { locale } = useI18n();

  const thisMonth = new Date().getMonth() + 1;
  const inSeason = SEASONAL_RISKS.filter((r) => r.months.includes(thisMonth));
  const offSeason = SEASONAL_RISKS.filter((r) => !r.months.includes(thisMonth));

  const renderCard = (r: SeasonalRisk) => (
    <View key={r.id} style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.disease, { color: colors.ink }]}>
            {r.disease[locale]} · {r.crop[locale]}
          </Text>
          <Text style={[styles.meta, { color: colors.inkMute }]}>
            {r.months
              .map((m) => new Date(2024, m - 1, 1).toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-GB', { month: 'short' }))
              .join(' · ')}
          </Text>
        </View>
        <RiskBadge level={r.risk} severityPct={r.risk === 'severe' ? 85 : r.risk === 'high' ? 65 : r.risk === 'medium' ? 45 : 25} />
      </View>
      <Text style={[styles.advice, { color: colors.inkSoft }]}>{r.watch[locale]}</Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.outbreaksEyebrow')} title={t('tools.outbreaksTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.intro, { color: colors.inkSoft }]}>{t('tools.outbreaksIntro')}</Text>

        <SectionLabel>{t('tools.outbreaksThisSeason')}</SectionLabel>
        {inSeason.length > 0 ? (
          inSeason.map(renderCard)
        ) : (
          <Text style={[styles.advice, { color: colors.inkMute, marginBottom: 16 }]}>
            —
          </Text>
        )}

        <View style={{ marginTop: 12 }}>
          <SectionLabel>{t('tools.outbreaksAllYear')}</SectionLabel>
          {offSeason.map(renderCard)}
        </View>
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
