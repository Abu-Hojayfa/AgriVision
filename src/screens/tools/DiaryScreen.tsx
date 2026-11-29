import { useCallback, useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Icon } from '@/components/ui/Icon';
import {
  addDiary,
  listDiary,
  removeDiary,
  type DiaryEntry,
} from '@/lib/farmStore';

type Kind = DiaryEntry['kind'];

export function DiaryScreen() {
  const colors = useColors();
  const t = useT();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [kind, setKind] = useState<Kind>('cost');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');

  const refresh = useCallback(() => {
    listDiary().then(setEntries);
  }, []);

  useFocusEffect(refresh);

  const totalCost = entries
    .filter((e) => e.kind === 'cost' || e.kind === 'spray')
    .reduce((s, e) => s + (e.amountBdt ?? 0), 0);
  const totalHarvest = entries
    .filter((e) => e.kind === 'harvest')
    .reduce((s, e) => s + (e.amountBdt ?? 0), 0);

  async function save() {
    if (!title.trim()) return;
    await addDiary({
      kind,
      title: title.trim(),
      amountBdt: amount ? parseFloat(amount) || null : null,
    });
    setTitle('');
    setAmount('');
    refresh();
  }

  const kindLabel = (k: Kind) =>
    t(k === 'cost' ? 'tools.diaryKindCost' : k === 'spray' ? 'tools.diaryKindSpray' : k === 'harvest' ? 'tools.diaryKindHarvest' : 'tools.diaryKindNote');

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.diaryEyebrow')} title={t('tools.diaryTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.totalsRow}>
          <View style={[styles.totalCard, { borderColor: colors.rule }]}>
            <Text style={[styles.totalValue, { color: '#C62828' }]}>৳{totalCost}</Text>
            <Text style={[styles.totalLabel, { color: colors.inkMute }]}>{t('tools.diaryTotalCost')}</Text>
          </View>
          <View style={[styles.totalCard, { borderColor: colors.rule }]}>
            <Text style={[styles.totalValue, { color: '#2E7D32' }]}>৳{totalHarvest}</Text>
            <Text style={[styles.totalLabel, { color: colors.inkMute }]}>{t('tools.diaryTotalHarvest')}</Text>
          </View>
        </View>

        <SegmentedControl
          options={[
            { value: 'cost' as Kind, label: t('tools.diaryKindCost') },
            { value: 'spray' as Kind, label: t('tools.diaryKindSpray') },
            { value: 'harvest' as Kind, label: t('tools.diaryKindHarvest') },
            { value: 'note' as Kind, label: t('tools.diaryKindNote') },
          ]}
          value={kind}
          onChange={setKind}
        />
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder={t('tools.diaryTitlePh')}
          placeholderTextColor={colors.inkMute}
          style={[styles.input, { borderColor: colors.rule, color: colors.ink }]}
        />
        <TextInput
          value={amount}
          onChangeText={(v) => setAmount(v.replace(/[^0-9.]/g, ''))}
          placeholder={t('tools.diaryAmountPh')}
          placeholderTextColor={colors.inkMute}
          keyboardType="decimal-pad"
          style={[styles.input, { borderColor: colors.rule, color: colors.ink }]}
        />
        <PrimaryButton label={t('tools.diaryAdd')} onPress={save} disabled={!title.trim()} />

        <View style={{ height: 26 }} />
        {entries.length === 0 ? (
          <Text style={[styles.empty, { color: colors.inkMute }]}>{t('tools.diaryEmpty')}</Text>
        ) : (
          entries.map((e) => (
            <View key={e.id} style={[styles.entry, { borderColor: colors.rule }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.entryTitle, { color: colors.ink }]}>{e.title}</Text>
                <Text style={[styles.entryMeta, { color: colors.inkMute }]}>
                  {kindLabel(e.kind)} · {new Date(e.createdAt).toLocaleDateString('en-GB')}
                </Text>
              </View>
              {e.amountBdt != null ? (
                <Text style={[styles.entryAmount, { color: colors.ink }]}>৳{e.amountBdt}</Text>
              ) : null}
              <Pressable
                onPress={async () => {
                  await removeDiary(e.id);
                  refresh();
                }}
                hitSlop={10}
                accessibilityLabel={t('tools.diaryDelete')}
              >
                <Icon name="trash-can-outline" size="md" color={colors.inkMute} />
              </Pressable>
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
  totalsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  totalCard: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 14 },
  totalValue: { fontSize: 20, fontWeight: '800' },
  totalLabel: { fontSize: 11, fontWeight: '700', marginTop: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    marginTop: 12,
  },
  empty: { fontSize: 14, lineHeight: 21 },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  entryTitle: { fontSize: 14, fontWeight: '700' },
  entryMeta: { fontSize: 12, marginTop: 3 },
  entryAmount: { fontSize: 15, fontWeight: '800' },
});
