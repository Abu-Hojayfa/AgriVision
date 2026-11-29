import { ScrollView, View, Text, Pressable, StyleSheet, Linking } from 'react-native';
import Constants from 'expo-constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Icon } from '@/components/ui/Icon';

/**
 * About — with the real disclaimer, in plain language.
 * Every claim here matches what the app actually does today: on-device
 * model, real accuracy figures (including the field number), on-device
 * storage, reference (not live) prices, seasonal (not live) watch.
 */
export function AboutScreen() {
  const colors = useColors();
  const t = useT();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const sections: { title: string; body: string }[] = [
    { title: t('about.whatTitle'), body: t('about.whatBody') },
    { title: t('about.limitTitle'), body: t('about.limitBody') },
    { title: t('about.disclaimerTitle'), body: t('about.disclaimerBody') },
    { title: t('about.modelTitle'), body: t('about.modelBody') },
    { title: t('about.privacyTitle'), body: t('about.privacyBody') },
    { title: t('about.sourcesTitle'), body: t('about.sourcesBody') },
    { title: t('about.helpTitle'), body: t('about.helpBody') },
  ];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('about.eyebrow')} title={t('about.title')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {sections.map((s) => (
          <View
            key={s.title}
            style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}
          >
            <SectionLabel>{s.title}</SectionLabel>
            <Text style={[styles.body, { color: colors.inkSoft }]}>{s.body}</Text>
          </View>
        ))}

        <Pressable
          onPress={() => Linking.openURL('tel:16123').catch(() => {})}
          style={[styles.callBtn, { backgroundColor: colors.accent }]}
        >
          <Icon name="phone" size="md" color="#FFFFFF" />
          <Text style={styles.callText}>{t('ask.callExpert')}</Text>
        </Pressable>

        <Text style={[styles.footer, { color: colors.inkMute }]}>
          {t('about.versionLine').replace('{version}', version)}
        </Text>
        <Text style={[styles.footer, { color: colors.inkMute }]}>{t('about.madeBy')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 8 },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  body: { fontSize: 13.5, lineHeight: 20 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 18,
  },
  callText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  footer: { fontSize: 11.5, textAlign: 'center', lineHeight: 17 },
});
