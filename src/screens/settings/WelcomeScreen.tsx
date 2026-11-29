import { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT, useI18n, type Locale } from '@/i18n';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { CROP_OPTIONS } from '@/data/crops';
import { getPrefs, savePrefs, saveProfile } from '@/lib/farmStore';

const APP_LOGO = require('../../../assets/images/logo.png');

/**
 * First-run setup — shown once, before the tabs, when prefs.onboarded
 * is false. Language first (so the rest of the form is readable), then
 * the farmer's name, district and crops. Saving or skipping both set
 * onboarded=true; everything can be changed later in Profile.
 */
export function WelcomeScreen() {
  const colors = useColors();
  const t = useT();
  const router = useRouter();
  const { locale, setLocale } = useI18n();

  const [name, setName] = useState('');
  const [district, setDistrict] = useState('');
  const [crops, setCrops] = useState<string[]>([]);

  const toggleCrop = (crop: string) =>
    setCrops((prev) => (prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]));

  const finish = async (save: boolean) => {
    if (save) {
      await saveProfile({ name: name.trim(), district: district.trim(), crops }).catch(() => {});
    }
    const current = await getPrefs().catch(() => null);
    await savePrefs({
      followUpReminders: current?.followUpReminders ?? true,
      onboarded: true,
    }).catch(() => {});
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.brandRow}>
          <Image source={APP_LOGO} style={styles.logo} contentFit="contain" />
          <View>
            <Text style={[styles.eyebrow, { color: colors.accent }]}>{t('welcome.eyebrow')}</Text>
            <Text style={[styles.appName, { color: colors.ink }]}>{t('app.name')}</Text>
          </View>
        </View>

        <Text style={[styles.title, { color: colors.ink }]}>{t('welcome.title')}</Text>
        <Text style={[styles.sub, { color: colors.inkSoft }]}>{t('welcome.sub')}</Text>

        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <SectionLabel>{t('welcome.languageLabel')}</SectionLabel>
          <SegmentedControl<Locale>
            options={[
              { value: 'en', label: t('settings.languageEnglish') },
              { value: 'bn', label: t('settings.languageBengali') },
            ]}
            value={locale}
            onChange={setLocale}
          />
        </View>

        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <Text style={[styles.fieldLabel, { color: colors.inkMute }]}>{t('profile.nameLabel')}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('profile.namePh')}
            placeholderTextColor={colors.inkMute}
            style={[styles.input, { backgroundColor: colors.paper, borderColor: colors.rule, color: colors.ink }]}
          />
          <Text style={[styles.fieldLabel, { color: colors.inkMute }]}>{t('profile.districtLabel')}</Text>
          <TextInput
            value={district}
            onChangeText={setDistrict}
            placeholder={t('profile.districtPh')}
            placeholderTextColor={colors.inkMute}
            style={[styles.input, { backgroundColor: colors.paper, borderColor: colors.rule, color: colors.ink }]}
          />
          <Text style={[styles.fieldLabel, { color: colors.inkMute }]}>{t('profile.cropsLabel')}</Text>
          <Text style={[styles.fieldHint, { color: colors.inkMute }]}>{t('profile.cropsHint')}</Text>
          <View style={styles.cropWrap}>
            {CROP_OPTIONS.map((crop) => {
              const active = crops.includes(crop);
              return (
                <Pressable
                  key={crop}
                  onPress={() => toggleCrop(crop)}
                  style={[
                    styles.cropChip,
                    active
                      ? { backgroundColor: colors.accent, borderColor: colors.accent }
                      : { backgroundColor: colors.paper, borderColor: colors.rule },
                  ]}
                >
                  <Text style={[styles.cropChipText, { color: active ? '#FFFFFF' : colors.inkSoft }]}>{crop}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable onPress={() => finish(true)} style={[styles.startBtn, { backgroundColor: colors.accent }]}>
          <Text style={styles.startBtnText}>{t('welcome.start')}</Text>
        </Pressable>
        <Pressable onPress={() => finish(false)} style={styles.skipBtn}>
          <Text style={[styles.skipText, { color: colors.inkMute }]}>{t('welcome.skip')}</Text>
        </Pressable>
        <Text style={[styles.note, { color: colors.inkMute }]}>{t('welcome.privacyNote')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 12 },

  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  logo: { width: 48, height: 48 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  appName: { fontSize: 20, fontWeight: '800' },

  title: { fontSize: 24, fontWeight: '800', lineHeight: 31 },
  sub: { fontSize: 14, lineHeight: 20, marginTop: 8, marginBottom: 20 },

  card: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 14 },
  fieldLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginTop: 10, marginBottom: 6 },
  fieldHint: { fontSize: 11, lineHeight: 15, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  cropWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  cropChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 9999, borderWidth: 1 },
  cropChipText: { fontSize: 12, fontWeight: '600' },

  startBtn: { paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 6 },
  startBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  skipBtn: { paddingVertical: 12, alignItems: 'center' },
  skipText: { fontSize: 13, fontWeight: '600' },
  note: { fontSize: 11.5, textAlign: 'center', marginTop: 2 },
});
