import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Icon } from '@/components/ui/Icon';
import { fetchNasaPowerWeather, type WeatherData } from '@/lib/nasaPowerApi';
import { getCurrentLocation } from '@/lib/location';

type Verdict = 'good' | 'caution' | 'avoid';

interface Assessment {
  verdict: Verdict;
  reasons: string[];
}

/**
 * Rule-based spray advice from today's weather. The rules are the standard
 * extension guidance: rain washes spray off, wind above ~15 km/h drifts it,
 * midday heat evaporates it, and high humidity raises disease pressure
 * (which makes a protectant spray more valuable, not less).
 */
function assess(w: WeatherData, t: (key: string) => string): Assessment {
  const reasons: string[] = [];
  let score = 0; // 0 = good, 1 = caution, 2 = avoid

  // A null reading means NASA had no valid data for it — the rule is
  // skipped, never judged on an invented number.
  if (w.rainfallMm != null && w.rainfallMm >= 1) {
    reasons.push(t('tools.reasonRain'));
    score = 2;
  }
  if (w.windKmh != null && w.windKmh >= 20) {
    reasons.push(t('tools.reasonWind'));
    score = 2;
  } else if (w.windKmh != null && w.windKmh >= 12) {
    reasons.push(t('tools.reasonWind'));
    score = Math.max(score, 1);
  }
  if (w.tempC != null && w.tempC >= 35) {
    reasons.push(t('tools.reasonHot'));
    score = Math.max(score, 1);
  }
  if (w.humidityPct != null && w.humidityPct >= 85 && score < 2) {
    reasons.push(t('tools.reasonHumid'));
  }
  if (reasons.length === 0) {
    reasons.push(t('tools.reasonCalm'));
  }
  return { verdict: score === 2 ? 'avoid' : score === 1 ? 'caution' : 'good', reasons };
}

const VERDICT_STYLE: Record<Verdict, { bg: string; icon: 'check-circle-outline' | 'alert-circle-outline' | 'close-circle-outline' }> = {
  good: { bg: '#2E7D32', icon: 'check-circle-outline' },
  caution: { bg: '#F57C00', icon: 'alert-circle-outline' },
  avoid: { bg: '#C62828', icon: 'close-circle-outline' },
};

export function SprayWindowScreen() {
  const colors = useColors();
  const t = useT();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const loc = await getCurrentLocation();
      const w = await fetchNasaPowerWeather(loc.latitude, loc.longitude, loc.cityName);
      setWeather(w);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load: state updates happen only after awaits (the button-driven
  // load() above may set state synchronously; an effect body may not).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const loc = await getCurrentLocation();
        const w = await fetchNasaPowerWeather(loc.latitude, loc.longitude, loc.cityName);
        if (!cancelled) setWeather(w);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const result = weather ? assess(weather, t) : null;
  const verdictKey =
    result?.verdict === 'good'
      ? 'tools.verdictGood'
      : result?.verdict === 'caution'
        ? 'tools.verdictCaution'
        : 'tools.verdictAvoid';

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.sprayEyebrow')} title={t('tools.sprayTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.accent} />
            <Text style={[styles.loadingText, { color: colors.inkMute }]}>
              {t('tools.sprayChecking')}
            </Text>
          </View>
        ) : !weather || !result ? (
          <View style={styles.loading}>
            <Icon name="weather-cloudy-alert" size={40} color={colors.inkMute} />
            <Text style={[styles.loadingText, { color: colors.inkMute }]}>
              {t('tools.weatherFailed')}
            </Text>
            <Pressable onPress={load} style={[styles.retryBtn, { backgroundColor: colors.accent }]}>
              <Text style={styles.retryText}>{t('tools.retry')}</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={[styles.verdictCard, { backgroundColor: VERDICT_STYLE[result.verdict].bg }]}>
              <Icon name={VERDICT_STYLE[result.verdict].icon} size={40} color="#FFFFFF" />
              <Text style={styles.verdictText}>{t(verdictKey)}</Text>
              <Text style={styles.verdictPlace}>
                {weather.locationName} · {weather.source}
              </Text>
            </View>

            <View style={styles.metricsRow}>
              <Metric label={t('home.temp')} value={weather.tempC != null ? `${Math.round(weather.tempC)}${t('home.degC')}` : '—'} />
              <Metric label={t('home.hum')} value={weather.humidityPct != null ? `${Math.round(weather.humidityPct)}${t('home.pct')}` : '—'} />
              <Metric label={t('home.rain')} value={weather.rainfallMm != null ? `${weather.rainfallMm}${t('home.mm')}` : '—'} />
              <Metric label={t('home.wind')} value={weather.windKmh != null ? `${Math.round(weather.windKmh)} ${t('home.kmh')}` : '—'} />
            </View>

            <SectionLabel>{t('tools.bestWindowLabel')}</SectionLabel>
            {result.reasons.map((r) => (
              <View key={r} style={styles.reasonRow}>
                <Icon name="circle-small" size="lg" color={colors.accent} />
                <Text style={[styles.reasonText, { color: colors.inkSoft }]}>{r}</Text>
              </View>
            ))}
            <View style={[styles.windowCard, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
              <Icon name="clock-outline" size="lg" color={colors.accent} />
              <Text style={[styles.windowText, { color: colors.ink }]}>{t('tools.bestWindowText')}</Text>
            </View>

            <PrimaryButton label={t('tools.sprayAgain')} onPress={load} variant="secondary" />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={[styles.metric, { borderColor: colors.rule }]}>
      <Text style={[styles.metricValue, { color: colors.ink }]}>{value}</Text>
      <Text style={[styles.metricLabel, { color: colors.inkMute }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  loading: { alignItems: 'center', paddingTop: 80, gap: 14 },
  loadingText: { fontSize: 14, textAlign: 'center', lineHeight: 20, paddingHorizontal: 12 },
  retryBtn: { paddingHorizontal: 22, paddingVertical: 11, borderRadius: 10, marginTop: 4 },
  retryText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  verdictCard: { borderRadius: 16, padding: 22, alignItems: 'center', gap: 8, marginBottom: 18 },
  verdictText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  verdictPlace: { color: '#FFFFFFCC', fontSize: 12, fontWeight: '600' },
  metricsRow: { flexDirection: 'row', gap: 10, marginBottom: 26 },
  metric: { flex: 1, borderWidth: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  metricValue: { fontSize: 16, fontWeight: '800' },
  metricLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, marginTop: 3 },
  reasonRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10, paddingRight: 8 },
  reasonText: { flex: 1, fontSize: 14, lineHeight: 20 },
  windowCard: {
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginVertical: 18,
    alignItems: 'flex-start',
  },
  windowText: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600' },
});
