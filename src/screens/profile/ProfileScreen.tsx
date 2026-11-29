import { useCallback, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  Pressable,
  Switch,
  TextInput,
  StyleSheet,
  Linking,
  Alert,
} from 'react-native';
import Constants from 'expo-constants';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { Icon } from '@/components/ui/Icon';
import { Avatar } from '@/components/ui/Avatar';
import { CROP_OPTIONS } from '@/data/crops';
import { getCurrentLocation } from '@/lib/location';
import {
  getPrefs,
  getProfile,
  listDamageReports,
  listDiary,
  listFollowUps,
  listLiveDiagnoses,
  savePrefs,
  saveProfile,
  type UserProfile,
} from '@/lib/farmStore';


/**
 * Profile — the farmer's OWN data only.
 * Name/district/crops are entered by the farmer and stored on-device;
 * the stats are counted from their real scans, follow-ups, diary and
 * reports. There is no demo persona and no fake toggle: the one switch
 * here (follow-up reminders) genuinely controls the Home screen.
 */
export function ProfileScreen() {
  const colors = useColors();
  const t = useT();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile>({ name: '', district: '', crops: [] });
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftDistrict, setDraftDistrict] = useState('');
  const [draftCrops, setDraftCrops] = useState<string[]>([]);
  const [stats, setStats] = useState({ scans: 0, followUps: 0, diary: 0, reports: 0 });
  const [reminders, setReminders] = useState(true);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const load = useCallback(() => {
    getProfile().then(setProfile).catch(() => {});
    getPrefs().then((p) => setReminders(p.followUpReminders)).catch(() => {});
    Promise.all([listLiveDiagnoses(), listFollowUps(), listDiary(), listDamageReports()])
      .then(([scans, fus, diary, reports]) =>
        setStats({
          scans: scans.length,
          followUps: fus.filter((f) => !f.done).length,
          diary: diary.length,
          reports: reports.length,
        }),
      )
      .catch(() => {});
  }, []);

  useFocusEffect(load);

  const startEdit = () => {
    setDraftName(profile.name);
    setDraftDistrict(profile.district);
    setDraftCrops(profile.crops);
    setEditing(true);
  };

  const saveEdit = async () => {
    const next: UserProfile = {
      name: draftName.trim(),
      district: draftDistrict.trim(),
      crops: draftCrops,
    };
    await saveProfile(next).catch(() => {});
    setProfile(next);
    setEditing(false);
  };

  const toggleCrop = (crop: string) =>
    setDraftCrops((prev) => (prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]));

  // Fill the district from the phone's GPS instead of typing it.
  const fillFromGps = async () => {
    const loc = await getCurrentLocation().catch(() => null);
    if (loc?.isDetected) {
      const pretty = loc.cityName.charAt(0) + loc.cityName.slice(1).toLowerCase();
      setDraftDistrict(pretty);
    }
  };

  const onReminders = async (value: boolean) => {
    setReminders(value);
    const current = await getPrefs().catch(() => null);
    await savePrefs({ followUpReminders: value, onboarded: current?.onboarded ?? false }).catch(() => {});
  };

  const handleCall = () => {
    Linking.openURL('tel:16123').catch(() => {
      Alert.alert('16123', 'Krishi Call Centre: 16123 (Toll Free)');
    });
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.topHeader}>
          <Text style={[styles.topEyebrow, { color: colors.accent }]}>{t('profile.eyebrow')}</Text>
          <Text style={[styles.topTitle, { color: colors.ink }]}>
            {profile.name || t('profile.guestName')}
          </Text>
        </View>

        {/* Farmer card */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <View style={styles.farmerHeader}>
            <Avatar name={profile.name} size={56} />
            <View style={styles.farmerInfo}>
              <Text style={[styles.farmerNameText, { color: colors.ink }]}>
                {profile.name || t('profile.guestName')}
              </Text>
              <Text style={[styles.farmerRoleText, { color: colors.inkSoft }]}>
                {profile.district || t('profile.guestSub')}
              </Text>
              {profile.crops.length > 0 ? (
                <View style={styles.badgeRow}>
                  {profile.crops.slice(0, 4).map((c) => (
                    <View key={c} style={[styles.tagBadge, { backgroundColor: colors.accent + '15', borderColor: colors.accent + '30' }]}>
                      <Text style={[styles.tagBadgeText, { color: colors.accent }]}>{c}</Text>
                    </View>
                  ))}
                  {profile.crops.length > 4 ? (
                    <Text style={[styles.tagBadgeText, { color: colors.inkMute }]}>+{profile.crops.length - 4}</Text>
                  ) : null}
                </View>
              ) : null}
            </View>
          </View>

          {!editing ? (
            <Pressable
              onPress={startEdit}
              style={[styles.editBtn, { borderColor: colors.accent }]}
            >
              <Icon name="pencil-outline" size="sm" color={colors.accent} />
              <Text style={[styles.editBtnText, { color: colors.accent }]}>{t('profile.edit')}</Text>
            </Pressable>
          ) : (
            <View style={styles.editForm}>
              <Text style={[styles.fieldLabel, { color: colors.inkMute }]}>{t('profile.nameLabel')}</Text>
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                placeholder={t('profile.namePh')}
                placeholderTextColor={colors.inkMute}
                style={[styles.input, { backgroundColor: colors.paper, borderColor: colors.rule, color: colors.ink }]}
              />
              <Text style={[styles.fieldLabel, { color: colors.inkMute }]}>{t('profile.districtLabel')}</Text>
              <TextInput
                value={draftDistrict}
                onChangeText={setDraftDistrict}
                placeholder={t('profile.districtPh')}
                placeholderTextColor={colors.inkMute}
                style={[styles.input, { backgroundColor: colors.paper, borderColor: colors.rule, color: colors.ink }]}
              />
              <Pressable onPress={fillFromGps} style={styles.locBtn}>
                <Icon name="crosshairs-gps" size={15} color={colors.accent} />
                <Text style={[styles.locBtnText, { color: colors.accent }]}>{t('profile.useLocation')}</Text>
              </Pressable>
              <Text style={[styles.fieldLabel, { color: colors.inkMute }]}>{t('profile.cropsLabel')}</Text>
              <Text style={[styles.fieldHint, { color: colors.inkMute }]}>{t('profile.cropsHint')}</Text>
              <View style={styles.cropWrap}>
                {CROP_OPTIONS.map((crop) => {
                  const active = draftCrops.includes(crop);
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
              <Pressable onPress={saveEdit} style={[styles.saveBtn, { backgroundColor: colors.accent }]}>
                <Text style={styles.saveBtnText}>{t('profile.save')}</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Real stats */}
        <View style={styles.statsGrid}>
          <StatTile value={stats.scans} label={t('profile.statsScans')} icon="camera-outline" color="#059669" colors={colors} />
          <StatTile value={stats.followUps} label={t('profile.statsFollowUps')} icon="bell-outline" color="#D97706" colors={colors} />
          <StatTile value={stats.diary} label={t('profile.statsDiary')} icon="notebook-outline" color="#2563EB" colors={colors} />
          <StatTile value={stats.reports} label={t('profile.statsReports')} icon="file-document-outline" color="#7C3AED" colors={colors} />
        </View>

        {/* Preferences that actually do something */}
        <View style={[styles.card, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextGroup}>
              <Text style={[styles.toggleLabel, { color: colors.ink }]}>{t('profile.remindersTitle')}</Text>
              <Text style={[styles.toggleSub, { color: colors.inkMute }]}>{t('profile.remindersSub')}</Text>
            </View>
            <Switch
              value={reminders}
              onValueChange={onReminders}
              trackColor={{ false: colors.rule, true: colors.accent }}
              thumbColor="#FFFFFF"
            />
          </View>

          <Pressable style={styles.linkRow} onPress={() => router.push('/settings')}>
            <View style={styles.toggleTextGroup}>
              <Text style={[styles.toggleLabel, { color: colors.ink }]}>{t('profile.settingsRow')}</Text>
              <Text style={[styles.toggleSub, { color: colors.inkMute }]}>{t('profile.settingsSub')}</Text>
            </View>
            <Icon name="chevron-right" size="md" color={colors.inkMute} />
          </Pressable>

          <Pressable style={[styles.linkRow, styles.linkRowLast]} onPress={() => router.push('/about')}>
            <View style={styles.toggleTextGroup}>
              <Text style={[styles.toggleLabel, { color: colors.ink }]}>{t('profile.aboutRow')}</Text>
              <Text style={[styles.toggleSub, { color: colors.inkMute }]}>{t('profile.aboutSub')}</Text>
            </View>
            <Icon name="chevron-right" size="md" color={colors.inkMute} />
          </Pressable>
        </View>

        {/* Hotline */}
        <Pressable
          style={({ pressed }) => [styles.hotlineCta, { backgroundColor: colors.accent, opacity: pressed ? 0.9 : 1 }]}
          onPress={handleCall}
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

        <Text style={[styles.memberNote, { color: colors.inkMute }]}>
          {t('profile.memberNote')} · v{version}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatTile({
  value,
  label,
  icon,
  color,
  colors,
}: {
  value: number;
  label: string;
  icon: string;
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.statTile, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
      <View style={[styles.statIconWrap, { backgroundColor: color + '15' }]}>
        <Icon name={icon as any} size={18} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.ink }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.inkMute }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },

  topHeader: { paddingTop: 16, paddingBottom: 12 },
  topEyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  topTitle: { fontSize: 22, fontWeight: '800', marginTop: 2 },

  card: { borderRadius: 18, padding: 16, borderWidth: 1, marginBottom: 16 },

  farmerHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },

  farmerInfo: { flex: 1, gap: 2 },
  farmerNameText: { fontSize: 17, fontWeight: '700' },
  farmerRoleText: { fontSize: 12, fontWeight: '500', lineHeight: 16 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  tagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    borderWidth: 1,
  },
  tagBadgeText: { fontSize: 10, fontWeight: '700' },

  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  editBtnText: { fontSize: 13, fontWeight: '700' },

  editForm: { marginTop: 16, gap: 6 },
  fieldLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginTop: 8 },
  fieldHint: { fontSize: 11, lineHeight: 15 },
  locBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 },
  locBtnText: { fontSize: 12.5, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  cropWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  cropChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: 1,
  },
  cropChipText: { fontSize: 12, fontWeight: '600' },
  saveBtn: {
    marginTop: 14,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  statTile: {
    width: '47.5%',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    gap: 6,
  },
  statIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600' },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  toggleTextGroup: { flex: 1, gap: 2 },
  toggleLabel: { fontSize: 14, fontWeight: '600' },
  toggleSub: { fontSize: 12, lineHeight: 16 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'transparent',
  },
  linkRowLast: { paddingBottom: 2 },

  hotlineCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 16,
  },
  hotlineLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hotlineIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hotlineTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  hotlineSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600' },

  memberNote: { fontSize: 11, textAlign: 'center', marginTop: 4 },
});
