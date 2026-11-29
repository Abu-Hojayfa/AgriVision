import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { runPipeline, PIPELINE_STAGES } from '@/data/pipeline';
import { runInference } from '@/model/inference';
import { diagnosisFromPrediction } from '@/model/diagnosisFromPrediction';
import { saveDiagnosis } from '@/lib/farmStore';
import { persistScanPhoto } from '@/lib/photoStore';
import { getCurrentLocation } from '@/lib/location';
import { Icon, Icons, type IconName } from '@/components/ui/Icon';

const STAGE_META: Record<string, { key: string; icon: IconName; desc: string }> = {
  upload:   { key: 'pipeline.stage_upload',   icon: Icons.upload,     desc: 'Securing image for processing' },
  quality:  { key: 'pipeline.stage_quality',  icon: Icons.imageCheck, desc: 'Checking blur & exposure' },
  crop:     { key: 'pipeline.stage_crop',     icon: Icons.crop,       desc: 'Identifying plant species' },
  disease:  { key: 'pipeline.stage_disease',  icon: Icons.disease,    desc: 'ConvNeXt-Tiny inference' },
  weather:  { key: 'pipeline.stage_weather',  icon: Icons.weather,    desc: 'NASA POWER · your location' },
  knowledge:{ key: 'pipeline.stage_knowledge',icon: Icons.knowledge,  desc: 'Matching disease profiles' },
  ebde:     { key: 'pipeline.stage_ebde',     icon: Icons.decision,   desc: 'Evidence-based scoring' },
};

export function ProgressScreen() {
  const router = useRouter();
  const colors = useColors();
  const t = useT();
  const { imageUri, crop } = useLocalSearchParams<{ imageUri?: string; crop?: string }>();
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [activeIndex, setActiveIndex] = useState(0);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const ctrl = new AbortController();
    (async () => {
      // Start real on-device inference immediately, in parallel with the
      // stage animation — the animation is pacing, not the work itself.
      const predictionPromise = imageUri
        ? runInference(imageUri, { cropHint: crop }).catch(() => null)
        : Promise.resolve(null);

      const iter = runPipeline(ctrl.signal);
      for await (const key of iter) {
        if (cancelled) return;
        setCompleted((prev) => new Set(prev).add(key));
        setActiveIndex((i) => i + 1);
      }
      if (cancelled) return;

      const prediction = await predictionPromise;
      if (cancelled) return;

      let targetId: string | null = null;
      if (prediction && prediction.kind !== 'unavailable') {
        // Real model result (diagnosis or an honest "unsure").
        let locationLabel = 'Location not detected';
        try {
          const loc = await getCurrentLocation();
          if (loc.isDetected) locationLabel = `${loc.cityName}, BD`;
        } catch {
          // keep the fallback label
        }
        if (cancelled) return;
        const dx = diagnosisFromPrediction(prediction, {
          cropHint: crop,
          locationLabel,
        });
        // Keep the farmer's photo with the diagnosis — copied out of the
        // OS cache into app storage so History can't lose it.
        if (imageUri) {
          dx.imageUri = await persistScanPhoto(imageUri, dx.id).catch(() => imageUri);
        }
        await saveDiagnosis(dx).catch(() => {});
        targetId = dx.id;
      } else {
        // No photo, or the model cannot run in this build: stop honestly.
        // There is no demo result to fall back to — a fabricated diagnosis
        // shown to a farmer is worse than no diagnosis.
        if (!cancelled) setUnavailable(true);
        return;
      }
      if (!cancelled && targetId) {
        setTimeout(() => router.replace(`/diagnosis/${targetId}` as any), 350);
      }
    })();
    return () => {
      cancelled = true;
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const finished = activeIndex >= PIPELINE_STAGES.length;
  const progress = Math.min(1, activeIndex / PIPELINE_STAGES.length);
  const pct = Math.round(progress * 100);

  const activeStageLabel =
    finished
      ? t('pipeline.finalising')
      : t(STAGE_META[PIPELINE_STAGES[activeIndex]?.key ?? '']?.key ?? 'pipeline.finalising');

  if (unavailable) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top', 'bottom']}>
        <View style={styles.unavailableWrap}>
          <View style={[styles.unavailableIcon, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
            <Icon name={Icons.alert} size="lg" color={colors.statusModerate} />
          </View>
          <Text style={[styles.unavailableTitle, { color: colors.ink }]}>{t('pipeline.unavailableTitle')}</Text>
          <Text style={[styles.unavailableBody, { color: colors.inkMute }]}>{t('pipeline.unavailableBody')}</Text>
          <Pressable
            onPress={() => router.replace('/scan')}
            style={[styles.unavailableBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={styles.unavailableBtnText}>{t('pipeline.unavailableBack')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top', 'bottom']}>

      {/* ── Top Bar ─────────────────────── */}
      <View style={[styles.topBar, { borderBottomColor: colors.rule }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={[styles.cancelText, { color: colors.accent }]}>{t('scan.cancel')}</Text>
        </Pressable>
        <Text style={[styles.topTitle, { color: colors.ink }]}>{t('pipeline.diagnosingTitle')}</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* ── Progress Hero ───────────────── */}
      <View style={[styles.heroCard, { backgroundColor: colors.accent }]}>
        {/* Big ring */}
        <View style={styles.ringOuter}>
          <View style={styles.ringInner}>
            <Text style={styles.ringPct}>{pct}</Text>
            <Text style={styles.ringUnit}>%</Text>
          </View>
        </View>

        <View style={styles.heroMeta}>
          <Text style={styles.heroLabel}>{t('pipeline.aiPipeline')}</Text>
          <Text style={styles.heroStage} numberOfLines={1}>{activeStageLabel}</Text>
        </View>

        {/* Bar */}
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${pct}%` as any }]} />
        </View>
        <Text style={styles.barNote}>
          {activeIndex} / {PIPELINE_STAGES.length} stages complete
        </Text>
      </View>

      {/* ── Stages List ─────────────────── */}
      <Text style={[styles.stagesHeader, { color: colors.inkMute }]}>
        {t('pipeline.stagesHeader')}
      </Text>

      <View style={styles.stagesList}>
        {PIPELINE_STAGES.map((stage, i) => {
          const isDone   = completed.has(stage.key);
          const isActive = !isDone && i === activeIndex;
          const meta     = STAGE_META[stage.key];
          const iconName = meta?.icon ?? 'check';

          return (
            <View
              key={stage.key}
              style={[
                styles.stageRow,
                isActive
                  ? { backgroundColor: colors.accent + '14', borderColor: colors.accent }
                  : isDone
                  ? { backgroundColor: colors.paperDeep, borderColor: colors.rule }
                  : { backgroundColor: colors.paper, borderColor: colors.ruleSoft, opacity: 0.55 },
              ]}
            >
              {/* Left icon */}
              <View style={[
                styles.stageIconWrap,
                {
                  backgroundColor: isDone
                    ? colors.accent + '1A'
                    : isActive
                    ? colors.accent + '22'
                    : colors.paperDeep,
                },
              ]}>
                <Icon
                  name={isDone ? Icons.checkBold : iconName}
                  size="sm"
                  color={isDone || isActive ? colors.accent : colors.inkMute}
                />
              </View>

              {/* Text */}
              <View style={styles.stageMeta}>
                <Text style={[
                  styles.stageLabel,
                  { color: isDone || isActive ? colors.ink : colors.inkMute },
                ]}>
                  {meta ? t(meta.key) : stage.key}
                </Text>
                <Text style={[styles.stageDesc, { color: colors.inkMute }]}>
                  {meta?.desc ?? ''} · {stage.durationMs} ms
                </Text>
              </View>

              {/* Status */}
              <View style={[
                styles.statusDot,
                {
                  backgroundColor: isDone
                    ? colors.statusHigh
                    : isActive
                    ? colors.statusModerate
                    : colors.ruleSoft,
                },
              ]} />
            </View>
          );
        })}
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  unavailableWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 14,
  },
  unavailableIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unavailableTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  unavailableBody: { fontSize: 14, lineHeight: 21, textAlign: 'center' },
  unavailableBtn: {
    marginTop: 10,
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: 9999,
  },
  unavailableBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  cancelText: { fontSize: 13, fontWeight: '700' },
  topTitle:   { fontSize: 13, fontWeight: '800', letterSpacing: 1 },

  // Hero
  heroCard: {
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 22,
    paddingVertical: 22,
    paddingHorizontal: 22,
    alignItems: 'center',
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 8px 30px rgba(46,125,50,0.30)' } as object)
      : {
          shadowColor: '#2E7D32',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.30,
          shadowRadius: 30,
          elevation: 8,
        }),
  },
  ringOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  ringInner: { flexDirection: 'row', alignItems: 'flex-end' },
  ringPct: {
    fontSize: 38,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 42,
  },
  ringUnit: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 28,
    marginLeft: 1,
  },
  heroMeta: { alignItems: 'center', marginTop: 14, gap: 3 },
  heroLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.6)', letterSpacing: 1.5 },
  heroStage: { fontSize: 14, fontWeight: '700', color: '#FFFFFF', textAlign: 'center' },
  barTrack: {
    marginTop: 16,
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: { height: '100%', backgroundColor: '#69F0AE', borderRadius: 2 },
  barNote: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '500',
    marginTop: 6,
  },

  // Stages
  stagesHeader: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginHorizontal: 20,
    marginTop: 22,
    marginBottom: 10,
  },
  stagesList: { flex: 1, paddingHorizontal: 20, gap: 6 },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  stageIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stageMeta: { flex: 1, gap: 2 },
  stageLabel: { fontSize: 13, fontWeight: '600' },
  stageDesc:  { fontSize: 10, lineHeight: 14 },
  statusDot:  { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
});
