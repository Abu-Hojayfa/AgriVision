import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors, useTheme, type ThemeMode } from '@/theme';
import { useT, useI18n, type Locale } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { FieldRow } from '@/components/ui/FieldRow';
import { Icon } from '@/components/ui/Icon';

const APP_LOGO = require('../../../assets/images/logo.png');

/**
 * Settings — language, appearance, app info.
 * Appearance defaults to "System" (follows the phone) until the user
 * picks otherwise; the choice persists on-device.
 * All colors come from the active palette — this screen used to be built
 * with light-only utility classes and hardcoded white cards, which is
 * why dark mode looked broken here.
 */
export function SettingsScreen() {
  const colors = useColors();
  const t = useT();
  const router = useRouter();
  const { locale, setLocale } = useI18n();
  const { mode, setMode } = useTheme();

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('profile.settingsRow')} title={t('app.name')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Brand */}
        <View style={styles.brandRow}>
          <Image source={APP_LOGO} style={styles.logo} contentFit="contain" />
          <View>
            <Text style={[styles.brandName, { color: colors.ink }]}>{t('app.name')}</Text>
            <Text style={[styles.brandSub, { color: colors.inkMute }]}>
              Agricultural Decision Support
            </Text>
          </View>
        </View>

        {/* Language */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <SectionLabel>{t('settings.languageTitle')}</SectionLabel>
          <Text style={[styles.hint, { color: colors.inkMute }]}>{t('settings.languageHint')}</Text>
          <SegmentedControl<Locale>
            options={[
              { value: 'en', label: t('settings.languageEnglish') },
              { value: 'bn', label: t('settings.languageBengali') },
            ]}
            value={locale}
            onChange={setLocale}
          />
        </View>

        {/* Appearance */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <SectionLabel>{t('settings.themeTitle')}</SectionLabel>
          <SegmentedControl<ThemeMode>
            options={[
              { value: 'light', label: t('settings.themeLight') },
              { value: 'dark', label: t('settings.themeDark') },
              { value: 'system', label: t('settings.themeSystem') },
            ]}
            value={mode}
            onChange={setMode}
          />
        </View>

        {/* About */}
        <Pressable
          onPress={() => router.push('/about')}
          style={[styles.card, styles.linkCard, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}
        >
          <View style={styles.linkText}>
            <Text style={[styles.linkTitle, { color: colors.ink }]}>{t('profile.aboutRow')}</Text>
            <Text style={[styles.hint, { color: colors.inkMute }]}>{t('profile.aboutSub')}</Text>
          </View>
          <Icon name="chevron-right" size="md" color={colors.inkMute} />
        </Pressable>

        {/* Version */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <SectionLabel>{t('settings.versionLabel')}</SectionLabel>
          <FieldRow label={t('settings.versionLabel')} value={version} divider={false} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 8 },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    marginBottom: 8,
  },
  logo: { width: 44, height: 44 },
  brandName: { fontSize: 19, fontWeight: '800' },
  brandSub: { fontSize: 12, fontWeight: '500' },

  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  hint: { fontSize: 12, lineHeight: 16, marginBottom: 10 },

  linkCard: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  linkText: { flex: 1 },
  linkTitle: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
});
