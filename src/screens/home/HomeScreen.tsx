import { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useFocusEffect } from 'expo-router';
import {
  completeFollowUp,
  getPrefs,
  getProfile,
  listFollowUps,
  listLiveDiagnoses,
  type FollowUp,
  type UserProfile,
} from '@/lib/farmStore';
import type { Diagnosis } from '@/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT, useI18n } from '@/i18n';
import { StatusPill } from '@/components/ui/StatusPill';
import { Avatar } from '@/components/ui/Avatar';
import { Icon, Icons } from '@/components/ui/Icon';
import { formatRelativeLong } from '@/lib/format';
import { fetchNasaPowerWeather, type WeatherData } from '@/lib/nasaPowerApi';
import { getCurrentLocation } from '@/lib/location';

const FARM_HERO = require('../../../assets/images/farm-hero.png');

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

const SERVICES = [
  { route: '/help', icon: 'lifebuoy', titleKey: 'tools.help', subKey: 'tools.helpSub' },
  { route: '/spray-window', icon: 'spray', titleKey: 'tools.spray', subKey: 'tools.spraySub' },
  { route: '/dose-calculator', icon: 'calculator-variant-outline', titleKey: 'tools.dose', subKey: 'tools.doseSub' },
  { route: '/fertilizer', icon: 'sack-outline', titleKey: 'tools.fert', subKey: 'tools.fertSub' },
  { route: '/market-prices', icon: 'scale-balance', titleKey: 'tools.market', subKey: 'tools.marketSub' },
  { route: '/diary', icon: 'notebook-outline', titleKey: 'tools.diary', subKey: 'tools.diarySub' },
  { route: '/outbreaks', icon: 'radar', titleKey: 'tools.outbreaks', subKey: 'tools.outbreaksSub' },
  { route: '/crop-calendar', icon: 'calendar-month-outline', titleKey: 'tools.calendar', subKey: 'tools.calendarSub' },
  { route: '/damage-report', icon: 'file-document-outline', titleKey: 'tools.damage', subKey: 'tools.damageSub' },
  { route: '/genuine-product', icon: 'shield-check-outline', titleKey: 'tools.genuine', subKey: 'tools.genuineSub' },
];

export function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const t = useT();
  const { locale, setLocale } = useI18n();
  const [liveRecent, setLiveRecent] = useState<Diagnosis[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [remindersOn, setRemindersOn] = useState(true);
  // Only the farmer's own on-device scans — no demo entries anywhere.
  const recent = liveRecent.slice(0, 3);
  const totalScans = liveRecent.length;
  const healthyCount = liveRecent.filter((d) => d.diseaseName === 'Healthy').length;
  const healthyPct = totalScans > 0 ? Math.round((healthyCount / totalScans) * 100) : 0;

  // null until NASA POWER answers; there are no placeholder numbers —
  // a failed fetch shows "unavailable", not an invented 31°C.
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherDone, setWeatherDone] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const loc = await getCurrentLocation();
        const wData = await fetchNasaPowerWeather(loc.latitude, loc.longitude, loc.cityName);
        setWeather(wData);
      } finally {
        setWeatherDone(true);
      }
    }
    loadData();
  }, []);

  const [followUps, setFollowUps] = useState<FollowUp[]>([]);

  const loadFollowUps = useCallback(() => {
    listFollowUps().then((items) =>
      setFollowUps(items.filter((f) => !f.done)),
    );
  }, []);

  useFocusEffect(loadFollowUps);

  useFocusEffect(
    useCallback(() => {
      listLiveDiagnoses().then(setLiveRecent).catch(() => {});
      getProfile().then(setProfile).catch(() => {});
      getPrefs().then((p) => setRemindersOn(p.followUpReminders)).catch(() => {});
    }, []),
  );

  const greetingKey = getGreetingKey();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Header ──────────────────────────────── */}
        <View style={styles.header}>
          <Pressable style={styles.headerLeft} onPress={() => router.push('/(tabs)/profile')}>
            <Avatar name={profile?.name} size={44} />
            <View style={styles.headerText}>
              <Text style={[styles.eyebrow, { color: colors.inkMute }]}>
                {t('app.name')}{weather ? ` · ${weather.locationName}` : ''}
              </Text>
              <Text style={[styles.greeting, { color: colors.ink }]}>
                {t(`greeting.${greetingKey}` as any)}
                {profile?.name ? `, ${profile.name.split(' ').slice(-1)[0]}` : ''} 👋
              </Text>
            </View>
          </Pressable>
          {/* Quick language switch — one tap, no settings trip */}
          <View style={[styles.langSwitch, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
            <Pressable
              onPress={() => setLocale('en')}
              style={[styles.langBtn, locale === 'en' && { backgroundColor: colors.accent }]}
            >
              <Text style={[styles.langText, { color: locale === 'en' ? '#FFFFFF' : colors.inkMute }]}>
                {t('home.langEn')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setLocale('bn')}
              style={[styles.langBtn, locale === 'bn' && { backgroundColor: colors.accent }]}
            >
              <Text style={[styles.langText, { color: locale === 'bn' ? '#FFFFFF' : colors.inkMute }]}>
                {t('home.langBn')}
              </Text>
            </Pressable>
          </View>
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
              <Text style={styles.heroBadgeText}>{t('home.heroBadge')}</Text>
            </View>
          </View>

          {/* Real stats from the farmer's own scans — nothing invented */}
          {totalScans > 0 ? (
            <>
              <View style={styles.heroStats}>
                <View style={styles.heroStat}>
                  <Text style={styles.heroScore}>{totalScans}</Text>
                  <Text style={styles.heroScoreSub}>{t('home.statsScans')}</Text>
                </View>
                <View style={styles.heroStat}>
                  <Text style={styles.heroScore}>{healthyPct}%</Text>
                  <Text style={styles.heroScoreSub}>{t('home.statsHealthy')}</Text>
                </View>
                <View style={styles.heroStat}>
                  <Text style={styles.heroScore}>{followUps.length}</Text>
                  <Text style={styles.heroScoreSub}>{t('home.statsFollowUps')}</Text>
                </View>
              </View>
              <View style={styles.heroBarTrack}>
                <View style={[styles.heroBarFill, { width: `${healthyPct}%` as any }]} />
              </View>
            </>
          ) : (
            <View style={styles.heroBottom}>
              <View>
                <Text style={styles.heroNoScansTitle}>{t('home.heroNoScans')}</Text>
                <Text style={styles.heroScoreSub}>{t('home.heroNoScansSub')}</Text>
              </View>
            </View>
          )}
        </View>

        {/* ── Weather Strip (NASA POWER API) ───────────────────────── */}
        <View style={{ marginHorizontal: 20, marginTop: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ fontSize: 10, fontWeight: '700', color: colors.inkMute, letterSpacing: 0.8 }}>
              NASA POWER API{weather ? ` · ${weather.locationName}` : ''}
            </Text>
            {weather ? (
              <Text style={{ fontSize: 10, fontWeight: '600', color: colors.accent }}>
                {weather.source}
              </Text>
            ) : null}
          </View>
          {weather ? (
            <View style={styles.sectionRow}>
              <WeatherTile icon="thermometer" value={`${weather.tempC ?? '—'}`} unit="°C" label="TEMP" color="#E53935" />
              <WeatherTile icon="water-percent" value={`${weather.humidityPct ?? '—'}`} unit="%" label="HUM" color="#1E88E5" />
              <WeatherTile icon="weather-rainy" value={`${weather.rainfallMm ?? '—'}`} unit="mm" label="RAIN" color="#039BE5" />
              <WeatherTile icon="weather-windy" value={`${weather.windKmh ?? '—'}`} unit="km/h" label="WIND" color="#43A047" />
            </View>
          ) : (
            <Text style={{ fontSize: 12.5, color: colors.inkMute, paddingVertical: 6 }}>
              {weatherDone ? t('home.weatherUnavailable') : '…'}
            </Text>
          )}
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

        {/* ── Farm Services ───────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>
              {t('tools.servicesTitle')}
            </Text>
          </View>
          <View style={styles.servicesGrid}>
            {SERVICES.map((svc) => (
              <Pressable
                key={svc.route}
                style={[styles.serviceCard, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}
                onPress={() => router.push(svc.route as any)}
              >
                <View style={[styles.serviceIconWrap, { backgroundColor: colors.accent + '16' }]}>
                  <Icon name={svc.icon as any} size="lg" color={colors.accent} />
                </View>
                <Text style={[styles.serviceTitle, { color: colors.ink }]}>{t(svc.titleKey)}</Text>
                <Text style={[styles.serviceSub, { color: colors.inkMute }]}>{t(svc.subKey)}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ── Follow-ups due ──────────────────────── */}
        {remindersOn && followUps.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>
                {t('tools.followUpsTitle')}
              </Text>
              <View style={styles.alertBadge}>
                <Text style={styles.alertBadgeText}>{followUps.length}</Text>
              </View>
            </View>
            {followUps.map((f) => {
              const due = new Date(f.dueAt) <= new Date();
              return (
                <View
                  key={f.id}
                  style={[styles.alertRow, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}
                >
                  <View style={[styles.alertDot, { backgroundColor: due ? '#D32F2F' : '#F59E0B' }]} />
                  <View style={styles.alertContent}>
                    <Text style={[styles.alertTitle, { color: colors.ink }]}>{f.label}</Text>
                    <Text style={[styles.alertMeta, { color: colors.inkMute }]}>
                      {t('tools.followUpCheck')} · {new Date(f.dueAt).toLocaleDateString('en-GB')}
                    </Text>
                  </View>
                  <Pressable
                    onPress={async () => {
                      await completeFollowUp(f.id);
                      loadFollowUps();
                    }}
                    style={[styles.followDoneBtn, { borderColor: colors.accent }]}
                  >
                    <Text style={[styles.followDoneText, { color: colors.accent }]}>
                      {t('tools.followUpDone')}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ) : null}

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

          {recent.length === 0 ? (
            <View style={[styles.diagnosisCard, { backgroundColor: colors.paper, borderColor: colors.rule }]}>
              <View style={styles.diagnosisBody}>
                <Text style={[styles.diagnosisName, { color: colors.ink }]}>{t('home.emptyRecentTitle')}</Text>
                <Text style={[styles.diagnosisDate, { color: colors.inkMute }]}>{t('home.emptyRecentBody')}</Text>
              </View>
            </View>
          ) : null}

          {recent.map((d) => (
            <Pressable
              key={d.id}
              style={[styles.diagnosisCard, { backgroundColor: colors.paper, borderColor: colors.rule }]}
              onPress={() => router.push(`/diagnosis/${d.id}` as any)}
            >
              <View style={[styles.diagnosisCropTag, { backgroundColor: colors.accent + '18' }]}>
                <Text style={[styles.diagnosisCropText, { color: colors.accent }]}>{d.crop}</Text>
              </View>
              {d.imageUri ? (
                <Image source={{ uri: d.imageUri }} style={styles.diagnosisThumb} contentFit="cover" />
              ) : null}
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

  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langSwitch: {
    flexDirection: 'row',
    borderRadius: 9999,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroStats: {
    flexDirection: 'row',
    gap: 24,
    paddingHorizontal: 20,
    paddingBottom: 6,
  },
  heroStat: {
    gap: 2,
  },
  heroNoScansTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },

  // Hero
  heroWrapper: {
    marginHorizontal: 20,
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  heroImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  heroGradientTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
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
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  serviceCard: {
    width: '48.5%',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  serviceIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  serviceTitle: { fontSize: 14, fontWeight: '700' },
  serviceSub: { fontSize: 11, marginTop: 3, lineHeight: 15 },
  followDoneBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  followDoneText: { fontSize: 12, fontWeight: '700' },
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
  diagnosisThumb: { width: 44, height: 44, borderRadius: 9 },
  diagnosisBody: { flex: 1, gap: 2 },
  diagnosisName: { fontSize: 14, fontWeight: '600' },
  diagnosisDate: { fontSize: 11 },
  diagnosisRight: { alignItems: 'flex-end', gap: 4 },
  diagnosisConf: { fontSize: 18, fontWeight: '800' },
});
