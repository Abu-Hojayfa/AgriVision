import { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  Pressable,
  Switch,
  StyleSheet,
  Linking,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import Constants from 'expo-constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors, useTheme, type ThemeMode } from '@/theme';
import { useT, useI18n, type Locale } from '@/i18n';
import { Icon } from '@/components/ui/Icon';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SegmentedControl } from '@/components/ui/SegmentedControl';

const FARMER_AVATAR = require('../../../assets/images/farmer-avatar.png');
const APP_LOGO = require('../../../assets/images/logo.png');

export function ProfileScreen() {
  const colors = useColors();
  const t = useT();
  const { locale, setLocale } = useI18n();
  const { mode, setMode } = useTheme();

  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [syncEnabled, setSyncEnabled] = useState(true);

  const version = Constants.expoConfig?.version ?? '1.0.0';
  const buildEnv =
    (Constants.expoConfig as { runtimeVersion?: string } | undefined)?.runtimeVersion ?? 'dev';

  const handleCallAgronomist = () => {
    Linking.openURL('tel:16123').catch(() => {
      Alert.alert('Hotline', 'Agronomist Hotline: 16123 (Toll Free)');
    });
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Header Eyebrow */}
        <View style={styles.topHeader}>
          <Text style={[styles.topEyebrow, { color: colors.accent }]}>
            {t('settings.eyebrow')}
          </Text>
          <Text style={[styles.topTitle, { color: colors.ink }]}>
            {t('settings.farmerName')}
          </Text>
        </View>

        {/* Farmer Main Card */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <View style={styles.farmerHeader}>
            <View style={styles.avatarWrapper}>
              <Image source={FARMER_AVATAR} style={styles.avatar} />
              <View style={[styles.verifiedBadge, { backgroundColor: colors.accent }]}>
                <Icon name="check-bold" size={10} color="#FFFFFF" />
              </View>
            </View>

            <View style={styles.farmerInfo}>
              <View style={styles.nameRow}>
                <Text style={[styles.farmerNameText, { color: colors.ink }]}>
                  {t('settings.farmerName')}
                </Text>
              </View>
              <Text style={[styles.farmerRoleText, { color: colors.inkSoft }]}>
                {t('settings.farmerRole')}
              </Text>
              
              <View style={styles.badgeRow}>
                <View style={[styles.tagBadge, { backgroundColor: colors.accent + '15', borderColor: colors.accent + '30' }]}>
                  <Icon name="map-marker" size={12} color={colors.accent} />
                  <Text style={[styles.tagBadgeText, { color: colors.accent }]}>
                    {t('settings.farmerLocation')}
                  </Text>
                </View>
                
                <View style={[styles.tagBadge, { backgroundColor: '#10B98115', borderColor: '#10B98130' }]}>
                  <Icon name="shield-check" size={12} color="#10B981" />
                  <Text style={[styles.tagBadgeText, { color: '#059669' }]}>
                    {t('settings.farmerBadge')}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Farm Stats Overview Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statTile, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
            <View style={[styles.statIconWrap, { backgroundColor: '#3B82F615' }]}>
              <Icon name="sprout" size={18} color="#2563EB" />
            </View>
            <Text style={[styles.statValue, { color: colors.ink }]}>4</Text>
            <Text style={[styles.statLabel, { color: colors.inkMute }]}>{t('settings.statsFields')}</Text>
          </View>

          <View style={[styles.statTile, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
            <View style={[styles.statIconWrap, { backgroundColor: '#10B98115' }]}>
              <Icon name="camera-outline" size={18} color="#059669" />
            </View>
            <Text style={[styles.statValue, { color: colors.ink }]}>12</Text>
            <Text style={[styles.statLabel, { color: colors.inkMute }]}>{t('settings.statsScans')}</Text>
          </View>

          <View style={[styles.statTile, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
            <View style={[styles.statIconWrap, { backgroundColor: '#8B5CF615' }]}>
              <Icon name="heart-pulse" size={18} color="#7C3AED" />
            </View>
            <Text style={[styles.statValue, { color: colors.ink }]}>94%</Text>
            <Text style={[styles.statLabel, { color: colors.inkMute }]}>{t('settings.statsHealth')}</Text>
          </View>

          <View style={[styles.statTile, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
            <View style={[styles.statIconWrap, { backgroundColor: '#F59E0B15' }]}>
              <Icon name="weather-partly-cloudy" size={18} color="#D97706" />
            </View>
            <Text style={[styles.statValue, { color: colors.ink }]}>Bogura</Text>
            <Text style={[styles.statLabel, { color: colors.inkMute }]}>{t('settings.statsLocation')}</Text>
          </View>
        </View>

        {/* My Farm & Crops Section */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <SectionLabel>{t('settings.myFarmTitle')}</SectionLabel>
          <Text style={[styles.sectionSubtitle, { color: colors.inkMute }]}>
            {t('settings.myFarmSubtitle')}
          </Text>

          <View style={styles.cropList}>
            {[
              { name: t('settings.cropTomato'), status: t('settings.cropAttention'), icon: 'chili-medium', healthy: false },
              { name: t('settings.cropPotato'), status: t('settings.cropHealthy'), icon: 'leaf', healthy: true },
              { name: t('settings.cropRice'), status: t('settings.cropHealthy'), icon: 'grass', healthy: true },
              { name: t('settings.cropWheat'), status: t('settings.cropHealthy'), icon: 'barley', healthy: true },
            ].map((item, idx) => (
              <View key={idx} style={[styles.cropRow, { backgroundColor: colors.paper, borderColor: colors.rule }]}>
                <View style={styles.cropLeft}>
                  <Icon name={item.icon as any} size={18} color={item.healthy ? colors.accent : '#F59E0B'} />
                  <Text style={[styles.cropName, { color: colors.ink }]}>{item.name}</Text>
                </View>
                <View style={[
                  styles.cropStatusBadge,
                  { backgroundColor: item.healthy ? colors.accent + '18' : '#F59E0B18' }
                ]}>
                  <Text style={[
                    styles.cropStatusText,
                    { color: item.healthy ? colors.accent : '#D97706' }
                  ]}>
                    {item.status}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <Pressable style={[styles.addFieldBtn, { borderColor: colors.accent }]}>
            <Text style={[styles.addFieldText, { color: colors.accent }]}>{t('settings.addField')}</Text>
          </Pressable>
        </View>

        {/* Agronomist Support & Hotline CTA */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <SectionLabel>{t('settings.supportTitle')}</SectionLabel>
          <Text style={[styles.sectionSubtitle, { color: colors.inkMute }]}>
            {t('settings.supportSubtitle')}
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.hotlineCta,
              { backgroundColor: colors.accent, opacity: pressed ? 0.9 : 1 }
            ]}
            onPress={handleCallAgronomist}
          >
            <View style={styles.hotlineLeft}>
              <View style={styles.hotlineIconCircle}>
                <Icon name="phone-in-talk" size={20} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.hotlineTitle}>{t('settings.callAgronomist')}</Text>
                <Text style={styles.hotlineSub}>{t('settings.agronomistNumber')}</Text>
              </View>
            </View>
            <Icon name="chevron-right" size={20} color="#FFFFFF" />
          </Pressable>

          <View style={[styles.settingToggleRow, { borderBottomColor: colors.rule }]}>
            <View style={styles.toggleTextGroup}>
              <Text style={[styles.toggleLabel, { color: colors.ink }]}>{t('settings.emergencyAlerts')}</Text>
              <Text style={[styles.toggleSub, { color: colors.inkMute }]}>{t('settings.emergencyAlertsSub')}</Text>
            </View>
            <Switch
              value={alertsEnabled}
              onValueChange={setAlertsEnabled}
              trackColor={{ false: colors.rule, true: colors.accent }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.settingToggleRow, { borderBottomWidth: 0, borderBottomColor: colors.rule }]}>
            <View style={styles.toggleTextGroup}>
              <Text style={[styles.toggleLabel, { color: colors.ink }]}>{t('settings.offlineSync')}</Text>
              <Text style={[styles.toggleSub, { color: colors.inkMute }]}>{t('settings.offlineSyncSub')}</Text>
            </View>
            <Switch
              value={syncEnabled}
              onValueChange={setSyncEnabled}
              trackColor={{ false: colors.rule, true: colors.accent }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Language Selection */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <SectionLabel>{t('settings.languageTitle')}</SectionLabel>
          <Text style={[styles.sectionSubtitle, { color: colors.inkMute }]}>{t('settings.languageHint')}</Text>
          <SegmentedControl<Locale>
            options={[
              { value: 'en', label: t('settings.languageEnglish') },
              { value: 'bn', label: t('settings.languageBengali') },
            ]}
            value={locale}
            onChange={setLocale}
          />
        </View>

        {/* Appearance / Theme Mode */}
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

        {/* Version Information */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <SectionLabel>{t('settings.versionLabel')}</SectionLabel>
          <View style={[styles.infoRow, { borderBottomColor: colors.rule }]}>
            <Text style={[styles.infoKey, { color: colors.inkMute }]}>{t('settings.versionLabel')}</Text>
            <Text style={[styles.infoVal, { color: colors.ink }]}>{version}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoKey, { color: colors.inkMute }]}>{t('settings.buildLabel')}</Text>
            <Text style={[styles.infoVal, { color: colors.ink }]}>{buildEnv}</Text>
          </View>
        </View>

        {/* About App & Privacy Safety */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <View style={styles.brandHeader}>
            <Image source={APP_LOGO} style={styles.appLogo} contentFit="contain" />
            <View>
              <Text style={[styles.brandTitle, { color: colors.ink }]}>{t('settings.title')}</Text>
              <Text style={[styles.brandSub, { color: colors.inkMute }]}>Agricultural Decision Support Platform</Text>
            </View>
          </View>

          <View style={[styles.aboutDivider, { backgroundColor: colors.rule }]} />

          <SectionLabel>{t('settings.aboutTitle')}</SectionLabel>
          <Text style={[styles.aboutText, { color: colors.inkSoft }]}>
            {t('settings.aboutBody')}
          </Text>

          <View style={styles.aboutSpace} />

          <SectionLabel>{t('settings.privacyTitle')}</SectionLabel>
          <Text style={[styles.aboutText, { color: colors.inkSoft }]}>
            {t('settings.privacyBody')}
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },

  topHeader: { paddingTop: 16, paddingBottom: 12 },
  topEyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  topTitle: { fontSize: 24, fontWeight: '800', marginTop: 2 },

  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },

  farmerHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  farmerInfo: { flex: 1, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  farmerNameText: { fontSize: 17, fontWeight: '700' },
  farmerRoleText: { fontSize: 12, fontWeight: '500' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  tagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
  },
  tagBadgeText: { fontSize: 10, fontWeight: '700' },

  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statTile: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  statIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  statValue: { fontSize: 16, fontWeight: '800' },
  statLabel: { fontSize: 9, fontWeight: '600', letterSpacing: 0.2, textAlign: 'center' },

  sectionSubtitle: { fontSize: 12, marginBottom: 12, marginTop: 2 },

  cropList: { gap: 8, marginBottom: 12 },
  cropRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  cropLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cropName: { fontSize: 13, fontWeight: '600' },
  cropStatusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  cropStatusText: { fontSize: 10, fontWeight: '700' },

  addFieldBtn: {
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  addFieldText: { fontSize: 12, fontWeight: '700' },

  hotlineCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
  },
  hotlineLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hotlineIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hotlineTitle: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  hotlineSub: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 1 },

  settingToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  toggleTextGroup: { flex: 1, paddingRight: 12 },
  toggleLabel: { fontSize: 13, fontWeight: '600' },
  toggleSub: { fontSize: 11, marginTop: 2 },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  infoKey: { fontSize: 13, fontWeight: '500' },
  infoVal: { fontSize: 13, fontWeight: '700' },

  brandHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  appLogo: { width: 40, height: 40 },
  brandTitle: { fontSize: 18, fontWeight: '800' },
  brandSub: { fontSize: 11 },
  aboutDivider: { height: 1, marginVertical: 10 },
  aboutText: { fontSize: 13, lineHeight: 20, marginTop: 4 },
  aboutSpace: { height: 12 },
});

