import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { Icon, Icons } from '@/components/ui/Icon';

const SUGGESTIONS = [
  { icon: 'leaf', text: 'Why are my tomato leaves turning yellow?' },
  { icon: 'weather-rainy', text: 'Is it safe to spray fungicide before rain?' },
  { icon: 'flask-outline', text: 'What is the best time to apply copper?' },
  { icon: 'clock-outline', text: 'How long does early blight take to spread?' },
];

const RECENT = [
  {
    q: 'Can I mix fungicide with fertiliser?',
    a: 'Generally not recommended — check product labels first.',
    time: '2h ago',
  },
  {
    q: 'What spray interval for copper-based fungicide?',
    a: 'Every 7–10 days during wet weather; 14 days when dry.',
    time: '1d ago',
  },
];

export function AskScreen() {
  const colors = useColors();
  const t = useT();
  const [recording, setRecording] = useState(false);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      {/* ── Header ────────────────────────── */}
      <View style={[styles.header, { borderBottomColor: colors.rule }]}>
        <Text style={[styles.eyebrow, { color: colors.accent }]}>{t('ask.eyebrow')}</Text>
        <Text style={[styles.title, { color: colors.ink }]}>{t('ask.title')}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Mic Button ──────────────────── */}
        <View style={styles.micSection}>
          <Pressable
            onPress={() => setRecording((r) => !r)}
            style={({ pressed }) => [
              styles.micOuter,
              recording
                ? { backgroundColor: colors.accent }
                : { backgroundColor: colors.paperDeep, borderColor: colors.accent },
              { opacity: pressed ? 0.85 : 1 },
              Platform.OS === 'web'
                ? ({ boxShadow: recording
                    ? '0 12px 36px rgba(46,125,50,0.40)'
                    : '0 6px 20px rgba(26,43,34,0.12)' } as object)
                : {
                    shadowColor: recording ? '#2E7D32' : '#1A2B22',
                    shadowOffset: { width: 0, height: recording ? 12 : 6 },
                    shadowOpacity: recording ? 0.40 : 0.12,
                    shadowRadius: recording ? 36 : 20,
                    elevation: recording ? 12 : 4,
                  },
            ]}
          >
            {/* Pulse ring */}
            {recording && (
              <View style={[styles.pulseRing, { borderColor: colors.accent + '40' }]} />
            )}
            <Icon
              name={recording ? Icons.micSlash : Icons.mic}
              size="xxl"
              color={recording ? '#FFFFFF' : colors.accent}
            />
          </Pressable>

          <Text style={[styles.micState, { color: recording ? colors.accent : colors.inkMute }]}>
            {recording ? t('ask.micListening') : t('ask.micTap')}
          </Text>
          <Text style={[styles.micHint, { color: colors.inkMute }]}>{t('ask.micHint')}</Text>
        </View>

        {/* ── Suggestions ─────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>
            {t('ask.suggestionsTitle')}
          </Text>
          {SUGGESTIONS.map((s, i) => (
            <Pressable
              key={i}
              style={[styles.suggestionRow, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}
            >
              <View style={[styles.suggIconWrap, { backgroundColor: colors.accent + '18' }]}>
                <Icon name={s.icon as any} size="sm" color={colors.accent} />
              </View>
              <Text style={[styles.suggText, { color: colors.inkSoft }]}>{s.text}</Text>
              <Icon name="chevron-right" size="sm" color={colors.inkMute} />
            </Pressable>
          ))}
        </View>

        {/* ── Recent Q&A ──────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>RECENT QUESTIONS</Text>
          {RECENT.map((r, i) => (
            <View
              key={i}
              style={[styles.recentCard, { backgroundColor: colors.paper, borderColor: colors.rule }]}
            >
              <View style={styles.recentTop}>
                <Icon name="chat-question-outline" size="sm" color={colors.accent} />
                <Text style={[styles.recentTime, { color: colors.inkMute }]}>{r.time}</Text>
              </View>
              <Text style={[styles.recentQ, { color: colors.ink }]}>{r.q}</Text>
              <Text style={[styles.recentA, { color: colors.inkSoft }]}>{r.a}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    gap: 3,
  },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title:   { fontSize: 20, fontWeight: '800' },

  // Mic
  micSection: { alignItems: 'center', paddingVertical: 36, gap: 14 },
  micOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
  },
  micState: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  micHint:  { fontSize: 11, textAlign: 'center', paddingHorizontal: 40 },

  // Sections
  section: { marginTop: 24, gap: 8 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 2 },

  // Suggestions
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  suggIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  suggText: { flex: 1, fontSize: 13, fontWeight: '500', lineHeight: 18 },

  // Recent
  recentCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  recentTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  recentTime: { fontSize: 11 },
  recentQ: { fontSize: 14, fontWeight: '600' },
  recentA: { fontSize: 12, lineHeight: 18 },
});
