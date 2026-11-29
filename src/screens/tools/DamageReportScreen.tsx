import { useCallback, useState } from 'react';
import { ScrollView, View, Text, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import {
  addDamageReport,
  listDamageReports,
  type DamageReport,
} from '@/lib/farmStore';

type Cause = DamageReport['cause'];
const CROPS = ['Rice', 'Potato', 'Tomato', 'Maize', 'Other'];

export function DamageReportScreen() {
  const colors = useColors();
  const t = useT();
  const [crop, setCrop] = useState('Rice');
  const [cause, setCause] = useState<Cause>('flood');
  const [land, setLand] = useState('');
  const [note, setNote] = useState('');
  const [reports, setReports] = useState<DamageReport[]>([]);
  const [saved, setSaved] = useState(false);

  const refresh = useCallback(() => {
    listDamageReports().then(setReports);
  }, []);

  useFocusEffect(refresh);

  const causeLabel = (c: Cause) =>
    t(
      c === 'flood'
        ? 'tools.damageCauseFlood'
        : c === 'cyclone'
          ? 'tools.damageCauseCyclone'
          : c === 'drought'
            ? 'tools.damageCauseDrought'
            : c === 'pest'
              ? 'tools.damageCausePest'
              : 'tools.damageCauseOther',
    );

  async function save() {
    const landN = parseFloat(land) || 0;
    if (landN <= 0) return;
    await addDamageReport({ crop, cause, landDecimal: landN, note: note.trim() });
    setLand('');
    setNote('');
    setSaved(true);
    refresh();
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.damageEyebrow')} title={t('tools.damageTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.intro, { color: colors.inkSoft }]}>{t('tools.damageIntro')}</Text>

        <SectionLabel>{t('tools.damageCrop')}</SectionLabel>
        <SegmentedControl
          options={CROPS.map((c) => ({ value: c, label: c }))}
          value={crop}
          onChange={setCrop}
        />

        <View style={{ height: 18 }} />
        <SectionLabel>{t('tools.damageCause')}</SectionLabel>
        <SegmentedControl
          options={[
            { value: 'flood' as Cause, label: t('tools.damageCauseFlood') },
            { value: 'cyclone' as Cause, label: t('tools.damageCauseCyclone') },
            { value: 'drought' as Cause, label: t('tools.damageCauseDrought') },
            { value: 'pest' as Cause, label: t('tools.damageCausePest') },
            { value: 'other' as Cause, label: t('tools.damageCauseOther') },
          ]}
          value={cause}
          onChange={setCause}
        />

        <View style={{ height: 18 }} />
        <SectionLabel>{t('tools.damageLand')}</SectionLabel>
        <TextInput
          value={land}
          onChangeText={(v) => setLand(v.replace(/[^0-9.]/g, ''))}
          keyboardType="decimal-pad"
          style={[styles.input, { borderColor: colors.rule, color: colors.ink }]}
        />
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={t('tools.damageNotePh')}
          placeholderTextColor={colors.inkMute}
          multiline
          style={[styles.input, styles.noteInput, { borderColor: colors.rule, color: colors.ink }]}
        />
        <PrimaryButton
          label={t('tools.damageSave')}
          onPress={save}
          disabled={!(parseFloat(land) > 0)}
        />
        {saved ? (
          <Text style={[styles.saved, { color: colors.accent }]}>{t('tools.damageSaved')}</Text>
        ) : null}

        <View style={{ height: 28 }} />
        <SectionLabel>{t('tools.damageMine')}</SectionLabel>
        {reports.length === 0 ? (
          <Text style={[styles.empty, { color: colors.inkMute }]}>{t('tools.damageEmpty')}</Text>
        ) : (
          reports.map((r) => (
            <View key={r.id} style={[styles.report, { borderColor: colors.rule }]}>
              <Text style={[styles.reportTitle, { color: colors.ink }]}>
                {r.crop} · {causeLabel(r.cause)} · {r.landDecimal} dec
              </Text>
              {r.note ? (
                <Text style={[styles.reportNote, { color: colors.inkSoft }]}>{r.note}</Text>
              ) : null}
              <Text style={[styles.reportDate, { color: colors.inkMute }]}>
                {new Date(r.createdAt).toLocaleDateString('en-GB')}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  intro: { fontSize: 14, lineHeight: 20, marginBottom: 22 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    marginBottom: 12,
  },
  noteInput: { minHeight: 76, textAlignVertical: 'top' },
  saved: { fontSize: 13, fontWeight: '700', marginTop: 12 },
  empty: { fontSize: 14 },
  report: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 },
  reportTitle: { fontSize: 14, fontWeight: '700' },
  reportNote: { fontSize: 13, lineHeight: 18, marginTop: 4 },
  reportDate: { fontSize: 12, marginTop: 6 },
});
