import {
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  Share,
} from 'react-native';
import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ConfidenceBar } from '@/components/indicators/ConfidenceBar';
import { StatusPill } from '@/components/ui/StatusPill';
import { Icon, Icons, type IconName } from '@/components/ui/Icon';
import { getDiagnosis } from '@/data/diagnoses';
import type { Diagnosis } from '@/types';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { addFollowUp, getLiveDiagnosis } from '@/lib/farmStore';
import { formatTimestamp } from '@/lib/format';

const TOMATO_DISEASE_IMG = require('../../../assets/images/tomato-disease.png');

const BAND_COLOR: Record<string, string> = {
  high: '#2E7D32',
  moderate: '#F57C00',
  low: '#D32F2F',
  insufficient: '#607D8B',
};

const CATEGORY_LABEL: Record<string, string> = {
  treatment: 'TREATMENT',
  prevention: 'PREVENTION',
  monitoring: 'MONITORING',
  consultation: 'CONSULTATION',
};

function categoryIcon(cat: string): IconName {
  switch (cat) {
    case 'treatment': return Icons.bacteria;
    case 'prevention': return Icons.shieldCheck;
    case 'monitoring': return Icons.imageCheck;
    case 'consultation': return Icons.mic;
    default: return Icons.alert;
  }
}

function categoryColor(cat: string): string {
  switch (cat) {
    case 'treatment': return '#D32F2F';
    case 'prevention': return '#2E7D32';
    case 'monitoring': return '#1E88E5';
    case 'consultation': return '#F57C00';
    default: return '#607D8B';
  }
}

export function ResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const t = useT();
  const demoDiagnosis = getDiagnosis(id ?? '');
  const [liveDiagnosis, setLiveDiagnosis] = useState<Diagnosis | undefined>(undefined);
  const [liveChecked, setLiveChecked] = useState(false);
  const [followUpSet, setFollowUpSet] = useState(false);

  // Real on-device results live in AsyncStorage, not the demo data set.
  useEffect(() => {
    if (demoDiagnosis || !id) {
      setLiveChecked(true);
      return;
    }
    let cancelled = false;
    getLiveDiagnosis(id)
      .then((found) => {
        if (!cancelled) {
          setLiveDiagnosis(found);
          setLiveChecked(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLiveChecked(true);
      });
    return () => {
      cancelled = true;
    };
  }, [demoDiagnosis, id]);

  const diagnosis = demoDiagnosis ?? liveDiagnosis;

  if (!diagnosis && !liveChecked) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
        <View style={styles.notFound}>
          <Text style={[styles.notFoundTitle, { color: colors.ink }]}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!diagnosis) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
        <View style={styles.notFound}>
          <Text style={[styles.notFoundTitle, { color: colors.ink }]}>{t('result.notFoundTitle')}</Text>
          <Pressable
            style={[styles.notFoundBtn, { backgroundColor: colors.accent }]}
            onPress={() => router.back()}
          >
            <Text style={styles.notFoundBtnText}>{t('result.goBack')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const bandColor = BAND_COLOR[diagnosis.confidenceBand] ?? colors.inkMute;
  const pct = Math.round(diagnosis.confidenceScore * 100);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      {/* ── Top bar ─────────────────────── */}
      <View style={[styles.topBar, { borderBottomColor: colors.rule }]}>
        <Pressable onPress={() => router.replace('/(tabs)')} hitSlop={12} style={styles.backBtn}>
          <Icon name="arrow-left" size="md" color={colors.accent} />
          <Text style={[styles.backText, { color: colors.accent }]}>{t('result.backHome')}</Text>
        </Pressable>
        <View style={styles.topActions}>
          <Pressable style={[styles.iconBtn, { backgroundColor: colors.paperDeep }]}>
            <Icon name="volume-high" size="sm" color={colors.accent} />
          </Pressable>
          <Pressable style={[styles.iconBtn, { backgroundColor: colors.paperDeep }]}>
            <Icon name="share-variant-outline" size="sm" color={colors.ink} />
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Hero Card ───────────────────── */}
        <View style={[styles.heroCard, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>

          {/* Disease image for Late Blight */}
          {diagnosis.diseaseName === 'Late Blight' && (
            <View style={styles.heroImgWrap}>
              <Image
                source={TOMATO_DISEASE_IMG}
                style={styles.heroImg}
                contentFit="cover"
              />
              <View style={styles.heroImgOverlay} />
            </View>
          )}

          {/* Crop + disease */}
          <View style={styles.heroCropRow}>
            <View style={[styles.cropChip, { backgroundColor: colors.accent + '18' }]}>
              <Text style={[styles.cropChipText, { color: colors.accent }]}>{diagnosis.crop.toUpperCase()}</Text>
            </View>
            <StatusPill kind="risk" value={diagnosis.riskLevel} />
          </View>

          <Text style={[styles.diseaseName, { color: colors.ink }]}>{diagnosis.diseaseName}</Text>
          {diagnosis.diseaseScientific && (
            <Text style={[styles.diseaseScientific, { color: colors.inkMute }]}>
              {diagnosis.diseaseScientific}
            </Text>
          )}

          {/* Confidence block */}
          <View style={[styles.confBlock, { backgroundColor: colors.paper, borderColor: colors.rule }]}>
            <View style={styles.confLeft}>
              <Text style={[styles.confPct, { color: bandColor }]}>{pct}%</Text>
              <Text style={[styles.confLabel, { color: colors.inkMute }]}>CONFIDENCE</Text>
            </View>
            <View style={styles.confRight}>
              <View style={styles.confBand}>
                <View style={[styles.confBandDot, { backgroundColor: bandColor }]} />
                <Text style={[styles.confBandText, { color: bandColor }]}>
                  {diagnosis.confidenceBand.toUpperCase()} BAND
                </Text>
              </View>
              <ConfidenceBar value={diagnosis.confidenceScore} fill={bandColor} height={6} />
              <Text style={[styles.confRange, { color: colors.inkMute }]}>
                {pct >= 85 ? '85+ percentile' : pct >= 65 ? '65–85 band' : pct >= 40 ? '40–65 band' : 'below 40'}
              </Text>
            </View>
          </View>

          {/* Severity + location */}
          <View style={styles.metaRow}>
            <View style={[styles.metaItem, { backgroundColor: colors.paper, borderColor: colors.rule }]}>
              <Icon name="alert-circle-outline" size="sm" color={colors.statusModerate} />
              <Text style={[styles.metaLabel, { color: colors.inkMute }]}>SEVERITY</Text>
              <Text style={[styles.metaValue, { color: colors.ink }]}>
                {diagnosis.severityPct == null ? '—' : `${diagnosis.severityPct}%`}
              </Text>
            </View>
            <View style={[styles.metaItem, { backgroundColor: colors.paper, borderColor: colors.rule }]}>
              <Icon name="map-marker-outline" size="sm" color={colors.accent} />
              <Text style={[styles.metaLabel, { color: colors.inkMute }]}>LOCATION</Text>
              <Text style={[styles.metaValue, { color: colors.ink }]} numberOfLines={1}>
                {diagnosis.location}
              </Text>
            </View>
            <View style={[styles.metaItem, { backgroundColor: colors.paper, borderColor: colors.rule }]}>
              <Icon name="clock-outline" size="sm" color={colors.inkMute} />
              <Text style={[styles.metaLabel, { color: colors.inkMute }]}>CAPTURED</Text>
              <Text style={[styles.metaValue, { color: colors.ink }]}>
                {formatTimestamp(diagnosis.capturedAt)}
              </Text>
            </View>
          </View>
        </View>

        {/* ── Recommendations ─────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>{t('resultExtra.planTitle')}</Text>
          {diagnosis.recommendations.map((rec, i) => {
            const cat = rec.category ?? 'treatment';
            const color = categoryColor(cat);
            const icon = categoryIcon(cat);
            return (
              <View
                key={i}
                style={[
                  styles.recCard,
                  { backgroundColor: colors.paper, borderColor: colors.rule },
                  Platform.OS === 'web'
                    ? ({ boxShadow: '0 2px 8px rgba(26,43,34,0.05)' } as object)
                    : {
                      shadowColor: '#1A2B22',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.05,
                      shadowRadius: 8,
                      elevation: 1,
                    },
                ]}
              >
                <View style={[styles.recIconWrap, { backgroundColor: color + '14' }]}>
                  <Icon name={icon} size="sm" color={color} />
                </View>
                <View style={styles.recBody}>
                  <Text style={[styles.recCategory, { color }]}>
                    {CATEGORY_LABEL[cat] ?? cat.toUpperCase()}
                    {'  ·  '}
                    {rec.priority <= 1
                      ? t('resultExtra.today')
                      : rec.priority === 2
                        ? t('resultExtra.nextDays')
                        : t('resultExtra.thisWeek')}
                  </Text>
                  <Text style={[styles.recText, { color: colors.inkSoft }]}>{rec.text}</Text>
                </View>
                <View style={[styles.recPriority, { backgroundColor: color + '18' }]}>
                  <Text style={[styles.recPriorityText, { color }]}>P{rec.priority}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* ── Actions ─────────────────────── */}
        <View style={styles.section}>
          <PrimaryButton
            label={t('resultExtra.findHelp')}
            leftIcon="lifebuoy"
            onPress={() => router.push('/help')}
          />
          <View style={{ height: 10 }} />
          <View style={styles.actionRow}>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                label={t('resultExtra.share')}
                variant="secondary"
                leftIcon="share-variant-outline"
                onPress={() => {
                  const pct = Math.round(diagnosis.confidenceScore * 100);
                  Share.share({
                    message: `AgriVision — ${diagnosis.crop}: ${diagnosis.diseaseName} (${pct}% confidence). ${diagnosis.severityPct == null ? '' : `Severity ${diagnosis.severityPct}%, `}risk ${diagnosis.riskLevel}. ${diagnosis.location}, ${formatTimestamp(diagnosis.capturedAt)}.`,
                  }).catch(() => {});
                }}
              />
            </View>
            <View style={{ width: 10 }} />
            <View style={{ flex: 1 }}>
              <PrimaryButton
                label={followUpSet ? t('resultExtra.followUpSet') : t('resultExtra.followUp')}
                variant="secondary"
                leftIcon="bell-outline"
                disabled={followUpSet}
                onPress={async () => {
                  await addFollowUp(
                    diagnosis.id,
                    `${diagnosis.crop} — ${diagnosis.diseaseName}`,
                    5,
                  );
                  setFollowUpSet(true);
                }}
              />
            </View>
          </View>
        </View>

        {/* ── Evidence ────────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>WHY WE BELIEVE THIS</Text>
          <View style={[styles.evidenceCard, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
            {[
              { icon: 'eye-outline', label: 'VISUAL', items: diagnosis.evidence.visionSymptoms },
              { icon: 'weather-cloudy', label: 'WEATHER', items: diagnosis.evidence.weatherFactors },
              { icon: 'book-open-outline', label: 'KNOWLEDGE', items: diagnosis.evidence.knowledgeMatches },
            ].map((ev) => (
              <View key={ev.label} style={styles.evidenceGroup}>
                <View style={styles.evidenceHeader}>
                  <Icon name={ev.icon as any} size="sm" color={colors.accent} />
                  <Text style={[styles.evidenceLabel, { color: colors.inkMute }]}>{ev.label}</Text>
                </View>
                {ev.items.map((item, j) => (
                  <View key={j} style={styles.evidenceItem}>
                    <View style={[styles.evidenceDot, { backgroundColor: colors.accent + '70' }]} />
                    <Text style={[styles.evidenceText, { color: colors.inkSoft }]}>{item}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>

        {/* ── Weather at capture ──────────── */}
        {diagnosis.weather && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>CONDITIONS AT CAPTURE</Text>
            <View style={styles.weatherRow}>
              <WeatherTile icon="thermometer" label="TEMP" value={`${diagnosis.weather.tempC}°C`} color="#E53935" bg="#E5393514" />
              <WeatherTile icon="water-percent" label="HUM" value={`${diagnosis.weather.humidityPct}%`} color="#1E88E5" bg="#1E88E514" />
              <WeatherTile icon="weather-rainy" label="RAIN" value={`${diagnosis.weather.rainfallMm}mm`} color="#039BE5" bg="#039BE514" />
            </View>
          </View>
        )}

        {/* ── Feedback ────────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>WAS THIS HELPFUL?</Text>
          <View style={styles.feedbackRow}>
            {[
              { icon: 'thumb-up-outline', label: 'Correct', color: '#2E7D32', bg: '#2E7D3218' },
              { icon: 'thumb-down-outline', label: 'Incorrect', color: '#D32F2F', bg: '#D32F2F18' },
              { icon: 'help-circle-outline', label: 'Not sure', color: '#607D8B', bg: '#607D8B18' },
            ].map((fb) => (
              <Pressable
                key={fb.label}
                style={[styles.feedbackBtn, { backgroundColor: fb.bg, borderColor: fb.color + '30' }]}
              >
                <Icon name={fb.icon as any} size="md" color={fb.color} />
                <Text style={[styles.feedbackLabel, { color: fb.color }]}>{fb.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function WeatherTile({
  icon, label, value, color, bg,
}: { icon: string; label: string; value: string; color: string; bg: string }) {
  return (
    <View style={[styles.weatherTile, { backgroundColor: bg }]}>
      <Icon name={icon as any} size="md" color={color} />
      <Text style={[styles.weatherValue, { color }]}>{value}</Text>
      <Text style={[styles.weatherLabel]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },

  // Not found
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  notFoundTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  notFoundBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  notFoundBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backText: { fontSize: 13, fontWeight: '700' },
  topActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hero card
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    marginTop: 16,
    padding: 16,
    gap: 10,
  },
  heroImgWrap: { borderRadius: 14, overflow: 'hidden', height: 160, marginBottom: 4 },
  heroImg: { width: '100%', height: '100%' },
  heroImgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(14,46,18,0.25)',
  },
  heroCropRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cropChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  cropChipText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  diseaseName: { fontSize: 24, fontWeight: '800', lineHeight: 28 },
  diseaseScientific: { fontSize: 13, fontStyle: 'italic' },

  // Confidence block
  confBlock: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  confLeft: { alignItems: 'center', minWidth: 60 },
  confPct: { fontSize: 36, fontWeight: '800', lineHeight: 38 },
  confLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 1, marginTop: 2 },
  confRight: { flex: 1, gap: 6 },
  confBand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  confBandDot: { width: 7, height: 7, borderRadius: 4 },
  confBandText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  confRange: { fontSize: 10 },

  // Meta row
  metaRow: { flexDirection: 'row', gap: 8 },
  metaItem: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    gap: 3,
  },
  metaLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8 },
  metaValue: { fontSize: 12, fontWeight: '700', textAlign: 'center' },

  // Section
  section: { marginTop: 22, gap: 8 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  actionRow: { flexDirection: 'row' },

  // Recommendations
  recCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  recIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  recBody: { flex: 1, gap: 3 },
  recCategory: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  recText: { fontSize: 13, lineHeight: 18 },
  recPriority: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    flexShrink: 0,
    alignSelf: 'flex-start',
  },
  recPriorityText: { fontSize: 10, fontWeight: '800' },

  // Evidence
  evidenceCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 14,
  },
  evidenceGroup: { gap: 6 },
  evidenceHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  evidenceLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  evidenceItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingLeft: 4 },
  evidenceDot: { width: 5, height: 5, borderRadius: 3, marginTop: 6, flexShrink: 0 },
  evidenceText: { fontSize: 12, lineHeight: 18, flex: 1 },

  // Weather
  weatherRow: { flexDirection: 'row', gap: 8 },
  weatherTile: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
  },
  weatherValue: { fontSize: 15, fontWeight: '700' },
  weatherLabel: { fontSize: 9, fontWeight: '700', color: '#7A9188', letterSpacing: 0.8 },

  // Feedback
  feedbackRow: { flexDirection: 'row', gap: 8 },
  feedbackBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  feedbackLabel: { fontSize: 12, fontWeight: '600' },
});
