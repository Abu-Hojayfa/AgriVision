import { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { StatusPill } from '@/components/ui/StatusPill';
import { Icon, Icons } from '@/components/ui/Icon';
import { DIAGNOSES } from '@/data/diagnoses';
import { formatRelativeLong } from '@/lib/format';
import { fetchNasaPowerWeather, type WeatherData } from '@/lib/nasaPowerApi';
import { getCurrentLocation } from '@/lib/location';

const FARMER_AVATAR = require('../../../assets/images/farmer-avatar.png');
const FARM_HERO = require('../../../assets/images/farm-hero.png');

const RISK_COLORS: Record<string, string> = {
  severe: '#991B1B',
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#16A34A',
};

interface WeatherTileProps {
  icon: string;
  value: string;
  unit: string;
  label: string;
  color: string;
}

function WeatherTile({ icon, value, unit, label, color }: WeatherTileProps) {
  const colors = useColors();
  return (
    <View style={[styles.weatherTile, { backgroundColor: color + '14' }]}>
      <Icon name={icon as any} size="md" color={color} />
      <Text style={[styles.weatherValue, { color: colors.ink }]}>
        {value}<Text style={styles.weatherUnit}>{unit}</Text>
      </Text>
      <Text style={[styles.weatherLabel, { color: colors.inkMute }]}>{label}</Text>
    </View>
  );
}

function getGreetingKey(): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

export function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const t = useT();
  const recent = DIAGNOSES.slice(0, 3);
  const healthScore = 76;

  const [weather, setWeather] = useState<WeatherData>({
    tempC: 31,
    humidityPct: 82,
    rainfallMm: 4,
    windKmh: 6,
    source: 'NASA POWER',
    locationName: 'BOGURA',
    fetchedAt: new Date().toISOString(),
  });

  useEffect(() => {
    async function loadData() {
      const loc = await getCurrentLocation();
      const wData = await fetchNasaPowerWeather(loc.latitude, loc.longitude, loc.cityName);
      setWeather(wData);
    }
    loadData();
  }, []);

  const greetingKey = getGreetingKey();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Header ──────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image source={FARMER_AVATAR} style={styles.avatar} />
            <View style={styles.headerText}>
              <Text style={[styles.eyebrow, { color: colors.inkMute }]}>
                {t('app.name')} · {weather.locationName}
              </Text>
              <Text style={[styles.greeting, { color: colors.ink }]}>
                {t(`greeting.${greetingKey}` as any)} 👋
              </Text>
            </View>
          </View>
          <Pressable style={[styles.iconBtn, { backgroundColor: colors.paperDeep }]}>
            <Icon name="bell-outline" size="md" color={colors.ink} />
          </Pressable>
        </View>

        {/* ── Farm Health Hero ─────────────────────── */}
        <View style={styles.heroWrapper}>
          <Image source={FARM_HERO} style={styles.heroImage} contentFit="cover" />
          {/* Deep gradient overlay */}
          <View style={styles.heroGradientTop} />
          <View style={styles.heroGradientBottom} />

          {/* Top badge */}
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadge}>
              <View style={styles.heroBadgeDot} />
              <Text style={styles.heroBadgeText}>FARM HEALTH INDEX</Text>
            </View>
          </View>

          {/* Score row */}
          <View style={styles.heroBottom}>
            <View>
              <Text style={styles.heroScore}>{healthScore}</Text>
              <Text style={styles.heroScoreSub}>/ 100  ·  76th percentile</Text>
            </View>
            <View style={styles.heroDelta}>
              <View style={styles.heroDeltaPill}>
                <Text style={styles.heroDeltaText}>▲ +4 pts</Text>
              </View>
              <Text style={styles.heroDeltaSub}>vs last week</Text>
            </View>
          </View>

          {/* Progress bar */}
          <View style={styles.heroBarTrack}>
            <View style={[styles.heroBarFill, { width: `${healthScore}%` as any }]} />
          </View>
        </View>

        {/* ── Weather Strip (NASA POWER API) ───────────────────────── */}
        <View style={{ marginHorizontal: 20, marginTop: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ fontSize: 10, fontWeight: '700', color: colors.inkMute, letterSpacing: 0.8 }}>
              NASA POWER API · {weather.locationName}
            </Text>
            <Text style={{ fontSize: 10, fontWeight: '600', color: colors.accent }}>
              {weather.source}
            </Text>
          </View>
          <View style={styles.sectionRow}>
            <WeatherTile icon="thermometer" value={`${weather.tempC}`} unit="°C" label="TEMP" color="#E53935" />
            <WeatherTile icon="water-percent" value={`${weather.humidityPct}`} unit="%" label="HUM" color="#1E88E5" />
            <WeatherTile icon="weather-rainy" value={`${weather.rainfallMm}`} unit="mm" label="RAIN" color="#039BE5" />
            <WeatherTile icon="weather-windy" value={`${weather.windKmh}`} unit="km/h" label="WIND" color="#43A047" />
          </View>
        </View>

        {/* ── Scan Crop Leaf Card ────────────────────────── */}
        <View style={[styles.scanCardContainer, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          {/* Title */}
          <Text style={[styles.scanCardTitle, { color: colors.ink }]}>
            {t('home.scanCardTitle')}
          </Text>
          <Text style={[styles.scanCardSub, { color: colors.inkMute }]}>
            Take a photo of a leaf to check for disease.
          </Text>

          {/* Side-by-side buttons */}
          <View style={styles.scanBtnRow}>
            <Pressable
              style={({ pressed }) => [
                styles.scanBtnPrimary,
                { backgroundColor: colors.accent, borderColor: colors.accentDeep, opacity: pressed ? 0.88 : 1 },
              ]}
              onPress={() => router.push('/scan')}
            >
              <View style={styles.btnContent}>
                <Icon name={Icons.camera} size={18} color="#FFFFFF" />
                <Text style={styles.scanBtnPrimaryText}>{t('home.scanCardCamera')}</Text>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.scanBtnSecondary,
                { backgroundColor: colors.paper, borderColor: colors.rule, opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={() => router.push('/scan')}
            >
              <View style={styles.btnContent}>
                <Icon name={Icons.gallery} size={18} color={colors.ink} />
                <Text style={[styles.scanBtnSecondaryText, { color: colors.ink }]}>{t('home.scanCardGallery')}</Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* ── Active Alerts ───────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>
              {t('home.alertsTitle')}
            </Text>
            <View style={styles.alertBadge}>
              <Text style={styles.alertBadgeText}>3</Text>
            </View>
          </View>

          {[
            { crop: t('home.alertTomatoCrop'), title: t('home.alertTomatoTitle'), meta: t('home.alertTomatoMeta'), level: 'medium' },
            { crop: t('home.alertPotatoCrop'), title: t('home.alertPotatoTitle'), meta: t('home.alertPotatoMeta'), level: 'severe' },
          ].map((a, i) => (
            <View key={i} style={[styles.alertRow, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
              <View style={[styles.alertDot, { backgroundColor: RISK_COLORS[a.level] }]} />
              <View style={styles.alertContent}>
                <Text style={[styles.alertCrop, { color: colors.accent }]}>{a.crop}</Text>
                <Text style={[styles.alertTitle, { color: colors.ink }]}>{a.title}</Text>
                <Text style={[styles.alertMeta, { color: colors.inkMute }]}>{a.meta}</Text>
              </View>
              <Icon name="chevron-right" size="sm" color={colors.inkMute} />
            </View>
          ))}
        </View>

        {/* ── Recent Diagnoses ─────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>
              {t('home.recentTitle')}
            </Text>
            <Pressable onPress={() => router.push('/(tabs)/history')}>
              <Text style={[styles.sectionLink, { color: colors.accent }]}>{t('home.recentHint')}</Text>
            </Pressable>
          </View>

          {recent.map((d) => (
            <Pressable
              key={d.id}
              style={[styles.diagnosisCard, { backgroundColor: colors.paper, borderColor: colors.rule }]}
              onPress={() => router.push(`/diagnosis/${d.id}` as any)}
            >
              <View style={[styles.diagnosisCropTag, { backgroundColor: colors.accent + '18' }]}>
                <Text style={[styles.diagnosisCropText, { color: colors.accent }]}>{d.crop}</Text>
              </View>
              <View style={styles.diagnosisBody}>
                <Text style={[styles.diagnosisName, { color: colors.ink }]}>{d.diseaseName}</Text>
                <Text style={[styles.diagnosisDate, { color: colors.inkMute }]}>
                  {formatRelativeLong(d.capturedAt)}
                </Text>
              </View>
              <View style={styles.diagnosisRight}>
                <Text style={[styles.diagnosisConf, { color: colors.ink }]}>
                  {Math.round(d.confidenceScore * 100)}%
                </Text>
                <StatusPill kind="risk" value={d.riskLevel} />
              </View>
            </Pressable>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingBottom: 32 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { gap: 2 },
  eyebrow: { fontSize: 11, fontWeight: '600', letterSpacing: 0.5 },
  greeting: { fontSize: 18, fontWeight: '700' },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hero
  heroWrapper: {
    marginHorizontal: 20,
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroGradientTop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(27,94,32,0.20)',
  },
  heroGradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 140,
    backgroundColor: 'rgba(14,46,18,0.85)',
  },
  heroTopRow: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  heroBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#69F0AE',
  },
  heroBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  heroBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  heroScore: {
    fontSize: 52,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 56,
  },
  heroScoreSub: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
  },
  heroDelta: { alignItems: 'flex-end', gap: 4 },
  heroDeltaPill: {
    backgroundColor: '#69F0AE30',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#69F0AE50',
  },
  heroDeltaText: { fontSize: 12, fontWeight: '700', color: '#69F0AE' },
  heroDeltaSub: { fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: '500' },
  heroBarTrack: {
    marginHorizontal: 16,
    marginBottom: 16,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  heroBarFill: {
    height: '100%',
    backgroundColor: '#69F0AE',
    borderRadius: 2,
  },

  // Weather
  sectionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  weatherTile: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 3,
  },
  weatherValue: { fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },
  weatherUnit: { fontSize: 10, fontWeight: '600' },
  weatherLabel: { fontSize: 9, fontWeight: '700', color: '#7A9188', letterSpacing: 0.8 },

  // Scan Card
  scanCardContainer: {
    marginHorizontal: 20,
    marginTop: 18,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 2px 10px rgba(15,23,42,0.06)' } as object)
      : {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 2,
      }),
  },
  scanCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  scanCardSub: {
    fontSize: 12,
    marginBottom: 14,
  },
  scanBtnRow: {
    display: "flex",
    flexDirection: 'row',
    // justifyContent: 'space-between',
    gap: 20
  },
  scanBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#2E7D32',

  },
  scanBtnPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    flexShrink: 1,
  },

  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#2E7D32',

  },

  scanBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#2E7D32',
  },
  scanBtnSecondaryText: {
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },

  // Sections
  section: { marginHorizontal: 20, marginTop: 24 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  sectionLink: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  alertBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#D32F2F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBadgeText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF' },

  // Alert rows
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  alertDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  alertContent: { flex: 1, gap: 1 },
  alertCrop: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  alertTitle: { fontSize: 13, fontWeight: '600' },
  alertMeta: { fontSize: 11, fontWeight: '400' },

  // Diagnosis cards
  diagnosisCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 2px 8px rgba(26,43,34,0.05)' } as object)
      : {
        shadowColor: '#1A2B22',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 1,
      }),
  },
  diagnosisCropTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    flexShrink: 0,
  },
  diagnosisCropText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  diagnosisBody: { flex: 1, gap: 2 },
  diagnosisName: { fontSize: 14, fontWeight: '600' },
  diagnosisDate: { fontSize: 11 },
  diagnosisRight: { alignItems: 'flex-end', gap: 4 },
  diagnosisConf: { fontSize: 18, fontWeight: '800' },
});
