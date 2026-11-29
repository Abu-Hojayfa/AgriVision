import { useMemo, useState } from 'react';
import { ScrollView, View, Text, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { FERTILISER_PLANS } from '@/data/farmTools';

export function FertilizerScreen() {
  const colors = useColors();
  const t = useT();
  const [crop, setCrop] = useState(FERTILISER_PLANS[0].crop);
  const [land, setLand] = useState('50');

  const plan = useMemo(
    () => FERTILISER_PLANS.find((p) => p.crop === crop) ?? FERTILISER_PLANS[0],
    [crop],
  );
  const landN = parseFloat(land) || 0;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.fertEyebrow')} title={t('tools.fertTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.intro, { color: colors.inkSoft }]}>{t('tools.fertIntro')}</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.cropScroll}
          contentContainerStyle={styles.cropScrollContent}
        >
          <SegmentedControl
            options={FERTILISER_PLANS.map((p) => ({ value: p.crop, label: p.crop }))}
            value={crop}
            onChange={setCrop}
          />
        </ScrollView>
        <Text style={[styles.season, { color: colors.inkMute }]}>{plan.season}</Text>

        <SectionLabel>{t('tools.fertLandLabel')}</SectionLabel>
        <TextInput
          value={land}
          onChangeText={(v) => setLand(v.replace(/[^0-9.]/g, ''))}
          keyboardType="decimal-pad"
          style={[styles.input, { borderColor: colors.rule, color: colors.ink }]}
        />

        <View style={{ height: 22 }} />
        <SectionLabel>{t('tools.fertTotal')}</SectionLabel>
        {plan.items.map((item) => (
          <View key={item.name} style={[styles.row, { borderColor: colors.rule }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.ink }]}>{item.name}</Text>
              <Text style={[styles.timing, { color: colors.inkMute }]}>{item.timing}</Text>
            </View>
            <Text style={[styles.amount, { color: colors.accent }]}>
              {landN > 0 ? `${trim(item.perDecimalKg * landN)} kg` : `${item.perDecimalKg} kg/dec`}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function trim(n: number): string {
  return Number.isInteger(n) ? `${n}` : n.toFixed(1);
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  intro: { fontSize: 14, lineHeight: 20, marginBottom: 20 },
  // Full-bleed horizontal scroller: negative margins cancel the screen
  // padding so chips can scroll edge-to-edge, while the content padding
  // keeps the first/last chip 20px from the screen edge at rest — without
  // this the end chips sat flush against the edge (0 x-padding).
  cropScroll: { marginBottom: 8, marginHorizontal: -20 },
  cropScrollContent: { paddingHorizontal: 20 },
  season: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, marginBottom: 18 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  name: { fontSize: 15, fontWeight: '700' },
  timing: { fontSize: 12, lineHeight: 16, marginTop: 3 },
  amount: { fontSize: 16, fontWeight: '800' },
});
