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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCallback, useState } from 'react';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { StatusPill } from '@/components/ui/StatusPill';
import { Icon } from '@/components/ui/Icon';
import { listLiveDiagnoses } from '@/lib/farmStore';
import type { Diagnosis } from '@/types';
import { formatRelativeShort } from '@/lib/format';

const EMPTY_HISTORY_IMG = require('../../../assets/images/empty-history.png');

const RISK_COLOR: Record<string, string> = {
  severe: '#880E4F',
  high: '#D32F2F',
  medium: '#F57C00',
  low: '#2E7D32',
};

const BAND_COLOR: Record<string, string> = {
  high: '#2E7D32',
  moderate: '#F57C00',
  low: '#D32F2F',
  insufficient: '#607D8B',
};

export function HistoryScreen() {
  const router = useRouter();
  const colors = useColors();
  const t = useT();
  const [live, setLive] = useState<Diagnosis[]>([]);

  useFocusEffect(
    useCallback(() => {
      listLiveDiagnoses().then(setLive).catch(() => {});
    }, []),
  );

  // Only the farmer's own scans — the demo dataset is gone.
  const sorted = [...live].sort(
    (a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime(),
  );

  const countHigh   = sorted.filter((d) => d.confidenceBand === 'high').length;
  const countMod    = sorted.filter((d) => d.confidenceBand === 'moderate').length;
  const countLow    = sorted.filter((d) => d.confidenceBand === 'low').length;
  const countHealth = sorted.filter((d) => d.diseaseName === 'Healthy').length;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      {/* ── Header ─────────────────────── */}
      <View style={[styles.header, { borderBottomColor: colors.rule }]}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.accent }]}>{t('history.eyebrow')}</Text>
          <Text style={[styles.title, { color: colors.ink }]}>
            {sorted.length} {t('history.entries')}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Summary stats ──────────────── */}
        <View style={styles.statsRow}>
          <StatCell label={t('history.bandHigh')}    value={countHigh}   color="#2E7D32" bg="#2E7D3214" />
          <StatCell label={t('history.bandModerate')} value={countMod}   color="#F57C00" bg="#F57C0014" />
          <StatCell label={t('history.bandLow')}      value={countLow}   color="#D32F2F" bg="#D32F2F14" />
          <StatCell label={t('history.bandHealthy')}  value={countHealth} color="#1E88E5" bg="#1E88E514" />
        </View>

        {/* ── List ───────────────────────── */}
        {sorted.length === 0 ? (
          <View style={styles.empty}>
            <Image source={EMPTY_HISTORY_IMG} style={styles.emptyImg} contentFit="contain" />
            <Text style={[styles.emptyTitle, { color: colors.ink }]}>{t('history.emptyTitle')}</Text>
            <Text style={[styles.emptySub, { color: colors.inkMute }]}>
              {t('history.emptyBody')}
            </Text>
            <Pressable
              onPress={() => router.push('/scan')}
              style={[styles.emptyCta, { backgroundColor: colors.accent }]}
            >
              <Text style={styles.emptyCtaText}>{t('history.emptyCta')}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {sorted.map((d) => {
              const bandColor = BAND_COLOR[d.confidenceBand] ?? colors.inkMute;
              return (
                <Pressable
                  key={d.id}
                  onPress={() => router.push(`/diagnosis/${d.id}` as any)}
                  style={[
                    styles.card,
                    { backgroundColor: colors.paper, borderColor: colors.rule },
                    Platform.OS === 'web'
                      ? ({ boxShadow: '0 2px 10px rgba(26,43,34,0.06)' } as object)
                      : {
                          shadowColor: '#1A2B22',
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: 0.06,
                          shadowRadius: 10,
                          elevation: 1,
                        },
                  ]}
                >
                  {/* Left accent bar */}
                  <View style={[styles.cardBar, { backgroundColor: RISK_COLOR[d.riskLevel] ?? colors.accent }]} />

                  {d.imageUri ? (
                    <Image source={{ uri: d.imageUri }} style={styles.thumb} contentFit="cover" />
                  ) : null}

                  <View style={styles.cardBody}>
                    {/* Top row */}
                    <View style={styles.cardTopRow}>
                      <View style={[styles.cropTag, { backgroundColor: colors.accent + '18' }]}>
                        <Text style={[styles.cropTagText, { color: colors.accent }]}>{d.crop}</Text>
                      </View>
                      <Text style={[styles.cardDate, { color: colors.inkMute }]}>
                        {formatRelativeShort(d.capturedAt)}
                      </Text>
                    </View>

                    {/* Disease name */}
                    <Text style={[styles.diseaseName, { color: colors.ink }]}>{d.diseaseName}</Text>
                    {d.diseaseScientific && (
                      <Text style={[styles.diseaseScientific, { color: colors.inkMute }]}>
                        {d.diseaseScientific}
                      </Text>
                    )}

                    {/* Bottom row */}
                    <View style={styles.cardBottomRow}>
                      <StatusPill kind="risk" value={d.riskLevel} />
                      <View style={styles.confWrap}>
                        <Text style={[styles.confPct, { color: bandColor }]}>
                          {Math.round(d.confidenceScore * 100)}%
                        </Text>
                        <Text style={[styles.confLabel, { color: colors.inkMute }]}>conf.</Text>
                      </View>
                    </View>
                  </View>

                  <Icon name="chevron-right" size="sm" color={colors.inkMute} />
                </Pressable>
              );
            })}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

function StatCell({
  label,
  value,
  color,
  bg,
}: {
  label: string;
  value: number;
  color: string;
  bg: string;
}) {
  return (
    <View style={[styles.statCell, { backgroundColor: bg }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },

  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 2 },
  title:   { fontSize: 22, fontWeight: '800' },
  searchBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
    marginBottom: 18,
  },
  statCell: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 3,
  },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 9,  fontWeight: '700', letterSpacing: 0.8 },

  // List
  list: { gap: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    paddingRight: 14,
  },
  cardBar: { width: 4, alignSelf: 'stretch' },
  thumb: { width: 56, height: 56, borderRadius: 10, marginLeft: 12, alignSelf: 'center' },
  cardBody: { flex: 1, paddingVertical: 12, paddingHorizontal: 12, gap: 5 },

  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cropTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  cropTagText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  cardDate: { fontSize: 11 },

  diseaseName:     { fontSize: 15, fontWeight: '700' },
  diseaseScientific: { fontSize: 11, fontStyle: 'italic' },

  cardBottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  confWrap:  { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  confPct:   { fontSize: 16, fontWeight: '800' },
  confLabel: { fontSize: 10 },

  // Empty
  empty: { alignItems: 'center', paddingVertical: 60, gap: 10 },
  emptyImg:   { width: 130, height: 130 },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptySub:   { fontSize: 12, textAlign: 'center', paddingHorizontal: 40, lineHeight: 18 },
  emptyCta:   { marginTop: 10, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 9999 },
  emptyCtaText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});
