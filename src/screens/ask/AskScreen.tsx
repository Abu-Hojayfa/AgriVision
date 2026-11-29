import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useColors } from '@/theme';
import { useT, useI18n } from '@/i18n';
import { Icon } from '@/components/ui/Icon';
import { FAQ } from '@/data/faq';

/**
 * Ask tab — an offline field guide, not a simulated chat.
 * Every question listed has a real, written answer (EN/বাংলা) in
 * src/data/faq.ts. Anything beyond the guide goes to a human: 16123.
 */
export function AskScreen() {
  const colors = useColors();
  const t = useT();
  const { locale } = useI18n();
  const [openId, setOpenId] = useState<string | null>(FAQ[0]?.id ?? null);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      {/* ── Header ────────────────────────── */}
      <View style={[styles.header, { borderBottomColor: colors.rule }]}>
        <Text style={[styles.eyebrow, { color: colors.accent }]}>{t('ask.eyebrow')}</Text>
        <Text style={[styles.title, { color: colors.ink }]}>{t('ask.title')}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.note, { color: colors.inkSoft }]}>{t('ask.guideNote')}</Text>

        <Pressable
          onPress={() => Linking.openURL('tel:16123').catch(() => {})}
          style={[styles.callBtn, { backgroundColor: colors.accent }]}
        >
          <Icon name="phone" size="md" color="#FFFFFF" />
          <Text style={styles.callText}>{t('ask.callExpert')}</Text>
        </Pressable>

        {/* ── Questions ─────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>
            {t('ask.suggestionsTitle')}
          </Text>
          {FAQ.map((item) => {
            const open = openId === item.id;
            return (
              <View
                key={item.id}
                style={[
                  styles.card,
                  { backgroundColor: colors.paperDeep, borderColor: colors.rule },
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
  title: { fontSize: 20, fontWeight: '800' },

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
