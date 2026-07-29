import { ScrollView, View, Text, Image, StyleSheet } from 'react-native';
import Constants from 'expo-constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT, useI18n, type Locale } from '@/i18n';
import { useTheme, type ThemeMode } from '@/theme';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SegmentedControl } from '@/components/ui/SegmentedControl';

const APP_LOGO = require('../../../assets/images/logo.png');

export function SettingsScreen() {
  const colors = useColors();
  const t = useT();
  const { locale, setLocale } = useI18n();
  const { mode, setMode } = useTheme();

  const version = Constants.expoConfig?.version ?? '1.0.0';
  const buildEnv = (Constants.expoConfig as { runtimeVersion?: string } | undefined)?.runtimeVersion ?? 'dev';

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} className="px-lg pb-xxl">
        {/* Profile / App Header */}
        <View className="py-md border-b border-rule mb-lg flex-row items-center gap-md">
          <Image source={APP_LOGO} style={styles.logo} resizeMode="contain" />
          <View>
            <Text className="text-[20px] font-extrabold text-ink">{t('app.name')}</Text>
            <Text className="text-[12px] text-ink-mute">Agricultural Decision Support Platform</Text>
          </View>
        </View>

        {/* Language Selection */}
        <View className="bg-white rounded-xl p-md border border-rule mb-md" style={styles.card}>
          <SectionLabel>{t('settings.languageTitle')}</SectionLabel>
          <Text className="text-[12px] text-ink-mute mb-sm">{t('settings.languageHint')}</Text>
          <SegmentedControl<Locale>
            options={[
              { value: 'en', label: t('settings.languageEnglish') },
              { value: 'bn', label: t('settings.languageBengali') },
            ]}
            value={locale}
            onChange={setLocale}
          />
        </View>

        {/* Theme / Appearance */}
        <View className="bg-white rounded-xl p-md border border-rule mb-md" style={styles.card}>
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

        {/* Version Information */}
        <View className="bg-white rounded-xl p-md border border-rule mb-md" style={styles.card}>
          <SectionLabel>{t('settings.versionLabel')}</SectionLabel>
          <View className="flex-row justify-between py-xs border-b border-rule-soft">
            <Text className="text-[13px] text-ink-mute">{t('settings.versionLabel')}</Text>
            <Text className="text-[13px] font-mono font-bold text-ink">{version}</Text>
          </View>
          <View className="flex-row justify-between py-xs">
            <Text className="text-[13px] text-ink-mute">{t('settings.buildLabel')}</Text>
            <Text className="text-[13px] font-mono font-bold text-ink">{buildEnv}</Text>
          </View>
        </View>

        {/* About App */}
        <View className="bg-white rounded-xl p-md border border-rule mb-md" style={styles.card}>
          <SectionLabel>{t('settings.aboutTitle')}</SectionLabel>
          <Text className="text-[13px] text-ink-soft leading-relaxed mt-xs">
            {t('settings.aboutBody')}
          </Text>
        </View>

        {/* Privacy & Responsible AI */}
        <View className="bg-white rounded-xl p-md border border-rule mb-xl" style={styles.card}>
          <SectionLabel>{t('settings.privacyTitle')}</SectionLabel>
          <Text className="text-[13px] text-ink-soft leading-relaxed mt-xs">
            {t('settings.privacyBody')}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 48,
    height: 48,
  },
  card: {
    shadowColor: '#1A2B22',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
});
