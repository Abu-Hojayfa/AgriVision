import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useEffect, useRef, useState } from 'react';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { useColors } from '@/theme';
import { useT, useI18n } from '@/i18n';
import { Icon } from '@/components/ui/Icon';
import { FAQ } from '@/data/faq';
import { matchFaq } from '@/lib/faqMatch';

/**
 * Ask tab — an offline field guide, not a simulated chat.
 * Every question listed has a real, written answer (EN/বাংলা) in
 * src/data/faq.ts. Anything beyond the guide goes to a human: 16123.
 *
 * Voice (prototype): the mic uses the phone's OWN speech recognition
 * service with locale bn-BD (expo-speech-recognition → Android
 * SpeechRecognizer / iOS SFSpeechRecognizer). There is no AgriVision
 * speech model and no recording is saved by the app. The transcript is
 * shown back to the farmer and matched to a guide question with
 * src/lib/faqMatch.ts; when nothing matches clearly the screen says so.
 * Recognition availability, bn-BD support and whether it needs a network
 * all depend on the device's speech service — every failure lands in an
 * honest notice, never a silent dead button. Requires a dev build
 * (native module); it does not work in Expo Go.
 */
const VOICE_LOCALE = 'bn-BD';

export function AskScreen() {
  const colors = useColors();
  const t = useT();
  const { locale } = useI18n();
  const [openId, setOpenId] = useState<string | null>(FAQ[0]?.id ?? null);

  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const [heard, setHeard] = useState<string | null>(null);
  const [matchedId, setMatchedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const cardY = useRef<Record<string, number>>({});

  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results[0]?.transcript ?? '';
    if (!event.isFinal) {
      setPartial(text);
      return;
    }
    setPartial('');
    setHeard(text);
    const match = matchFaq(text);
    if (match) {
      setMatchedId(match.entry.id);
      setOpenId(match.entry.id);
      setNotice(null);
    } else {
      setMatchedId(null);
      setNotice(t('ask.voiceNoMatch'));
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    setListening(false);
    setPartial('');
    switch (event.error) {
      case 'aborted':
        return; // our own stop/abort — not a failure
      case 'no-speech':
      case 'speech-timeout':
        setNotice(t('ask.voiceNoSpeech'));
        return;
      case 'network':
        setNotice(t('ask.voiceNetwork'));
        return;
      case 'not-allowed':
        setNotice(t('ask.voicePermDenied'));
        return;
      case 'language-not-supported':
        setNotice(t('ask.voiceNoBn'));
        return;
      case 'service-not-allowed':
        setNotice(t('ask.voiceUnavailable'));
        return;
      default:
        setNotice(t('ask.voiceError'));
    }
  });

  useSpeechRecognitionEvent('nomatch', () => {
    setListening(false);
    setPartial('');
    setNotice(t('ask.voiceNoSpeech'));
  });

  useSpeechRecognitionEvent('end', () => {
    setListening(false);
    setPartial('');
  });

  useEffect(() => {
    return () => {
      try {
        ExpoSpeechRecognitionModule.abort();
      } catch {
        // Native module gone with the screen — nothing to clean up.
      }
    };
  }, []);

  // Scroll the matched card into view once it has opened.
  useEffect(() => {
    if (!matchedId || !heard) return;
    const y = cardY.current[matchedId];
    if (y == null) return;
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 12), animated: true });
    }, 350);
    return () => clearTimeout(timer);
  }, [matchedId, heard]);

  const startListening = async () => {
    setNotice(null);
    setHeard(null);
    setMatchedId(null);
    setPartial('');
    try {
      if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        setNotice(t('ask.voiceUnavailable'));
        return;
      }
      // Check bn-BD support when the service reports its locales. An empty
      // list means "unknown" on some Android services — proceed and let the
      // recognizer's own language-not-supported error speak if it fails.
      try {
        const { locales } = await ExpoSpeechRecognitionModule.getSupportedLocales({});
        if (locales.length > 0 && !locales.some((l) => l.toLowerCase().startsWith('bn'))) {
          setNotice(t('ask.voiceNoBn'));
          return;
        }
      } catch {
        // Locale listing is best-effort only.
      }
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm.granted) {
        setNotice(t('ask.voicePermDenied'));
        return;
      }
      setListening(true);
      ExpoSpeechRecognitionModule.start({
        lang: VOICE_LOCALE,
        interimResults: true,
        continuous: false,
      });
    } catch {
      setListening(false);
      setNotice(t('ask.voiceError'));
    }
  };

  const onMicPress = () => {
    if (listening) {
      try {
        ExpoSpeechRecognitionModule.stop();
      } catch {
        setListening(false);
      }
      return;
    }
    void startListening();
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      {/* ── Header ────────────────────────── */}
      <View style={[styles.header, { borderBottomColor: colors.rule }]}>
        <Text style={[styles.eyebrow, { color: colors.accent }]}>{t('ask.eyebrow')}</Text>
        <Text style={[styles.title, { color: colors.ink }]}>{t('ask.title')}</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <Text style={[styles.note, { color: colors.inkSoft }]}>{t('ask.guideNote')}</Text>

        <Pressable
          onPress={() => Linking.openURL('tel:16123').catch(() => {})}
          style={[styles.callBtn, { backgroundColor: colors.accent }]}
        >
          <Icon name="phone" size="md" color="#FFFFFF" />
          <Text style={styles.callText}>{t('ask.callExpert')}</Text>
        </Pressable>

        {/* ── Voice prototype ───────────── */}
        <View
          style={[
            styles.voiceCard,
            { backgroundColor: colors.paperDeep, borderColor: colors.rule },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>
            {t('ask.voiceTitle')}
          </Text>
          <Text style={[styles.voiceHint, { color: colors.inkSoft }]}>
            {t('ask.voiceHint')}
          </Text>

          <View style={styles.voiceRow}>
            <Pressable
              onPress={onMicPress}
              accessibilityRole="button"
              accessibilityLabel={listening ? t('ask.voiceStop') : t('ask.voiceStart')}
              style={[
                styles.micBtn,
                { backgroundColor: listening ? colors.statusLow : colors.accent },
              ]}
            >
              <Icon name="microphone" size="xl" color="#FFFFFF" />
            </Pressable>
            <Text style={[styles.voiceState, { color: colors.ink }]}>
              {listening ? t('ask.voiceListening') : t('ask.voiceStart')}
            </Text>
          </View>

          {listening && partial ? (
            <Text style={[styles.heardText, { color: colors.inkSoft }]}>{partial}</Text>
          ) : null}

          {heard ? (
            <View style={[styles.heardWrap, { borderTopColor: colors.rule }]}>
              <Text style={[styles.answerLabel, { color: colors.accent }]}>
                {t('ask.voiceHeard')}
              </Text>
              <Text style={[styles.heardText, { color: colors.ink }]}>{heard}</Text>
              {matchedId ? (
                <Text style={[styles.matchedText, { color: colors.accent }]}>
                  {t('ask.voiceMatched')}
                </Text>
              ) : null}
            </View>
          ) : null}

          {notice ? (
            <Text style={[styles.noticeText, { color: colors.statusLow }]}>{notice}</Text>
          ) : null}

          <Text style={[styles.protoNote, { color: colors.inkMute }]}>
            {t('ask.voiceProtoNote')}
          </Text>
        </View>

        {/* ── Questions ─────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>
            {t('ask.suggestionsTitle')}
          </Text>
          {FAQ.map((item) => {
            const open = openId === item.id;
            const isMatch = matchedId === item.id;
            return (
              <View
                key={item.id}
                onLayout={(e) => {
                  cardY.current[item.id] = e.nativeEvent.layout.y;
                }}
                style={[
                  styles.card,
                  { backgroundColor: colors.paperDeep, borderColor: colors.rule },
                  isMatch && { borderColor: colors.accent, borderWidth: 2 },
                ]}
              >
                <Pressable
                  onPress={() => setOpenId(open ? null : item.id)}
                  style={styles.cardHead}
                >
                  <View style={[styles.iconWrap, { backgroundColor: colors.accent + '18' }]}>
                    <Icon name={item.icon as any} size="sm" color={colors.accent} />
                  </View>
                  <Text style={[styles.qText, { color: colors.ink }]}>{item.q[locale]}</Text>
                  <Icon
                    name={open ? 'chevron-up' : 'chevron-down'}
                    size="sm"
                    color={colors.inkMute}
                  />
                </Pressable>
                {open ? (
                  <View style={styles.answerWrap}>
                    <Text style={[styles.answerLabel, { color: colors.accent }]}>
                      {t('ask.answerLabel')}
                    </Text>
                    <Text style={[styles.aText, { color: colors.inkSoft }]}>{item.a[locale]}</Text>
                  </View>
                ) : null}
              </View>
            );
          })}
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
  title: { fontSize: 22, fontWeight: '800' },

  note: { fontSize: 13, lineHeight: 19, marginTop: 16 },

  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  callText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

  voiceCard: {
    marginTop: 20,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 8,
  },
  voiceHint: { fontSize: 13, lineHeight: 19 },
  voiceRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 },
  micBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  voiceState: { flex: 1, fontSize: 14, fontWeight: '700', lineHeight: 19 },
  heardWrap: { borderTopWidth: 1, paddingTop: 10, gap: 4 },
  heardText: { fontSize: 14, lineHeight: 20 },
  matchedText: { fontSize: 12.5, fontWeight: '700', lineHeight: 18 },
  noticeText: { fontSize: 13, lineHeight: 19, fontWeight: '600' },
  protoNote: { fontSize: 11.5, lineHeight: 16 },

  section: { marginTop: 24, gap: 8 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 2 },

  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  qText: { flex: 1, fontSize: 13.5, fontWeight: '600', lineHeight: 18 },
  answerWrap: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 4,
  },
  answerLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  aText: { fontSize: 13, lineHeight: 19 },
});
