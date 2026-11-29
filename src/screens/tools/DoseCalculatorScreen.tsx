import { useMemo, useState } from 'react';
import { ScrollView, View, Text, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Icon } from '@/components/ui/Icon';

/**
 * Mix calculator. The farmer copies the rate from the product label
 * (ml or g per litre); the app works out per-tank and whole-field amounts
 * from land size, tank size and water volume. No dose is ever invented
 * here — the label is the source, this is arithmetic.
 */
export function DoseCalculatorScreen() {
  const colors = useColors();
  const t = useT();

  const [land, setLand] = useState('50');
  const [rate, setRate] = useState('2');
  const [tank, setTank] = useState('16');
  const [waterPerDecimal, setWaterPerDecimal] = useState('10');

  const calc = useMemo(() => {
    const landN = parseFloat(land) || 0;
    const rateN = parseFloat(rate) || 0;
    const tankN = parseFloat(tank) || 0;
    const waterN = parseFloat(waterPerDecimal) || 0;
    const totalWater = landN * waterN;
    const tanks = tankN > 0 ? Math.ceil(totalWater / tankN) : 0;
    return {
      perTank: rateN * tankN,
      tanks,
      totalProduct: rateN * totalWater,
      totalWater,
      valid: landN > 0 && rateN > 0 && tankN > 0 && waterN > 0,
    };
  }, [land, rate, tank, waterPerDecimal]);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.doseEyebrow')} title={t('tools.doseTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.intro, { color: colors.inkSoft }]}>{t('tools.doseIntro')}</Text>

        <NumberField label={t('tools.landLabel')} value={land} onChange={setLand} />
        <NumberField label={t('tools.rateLabel')} value={rate} onChange={setRate} />
        <NumberField label={t('tools.tankLabel')} value={tank} onChange={setTank} />
        <NumberField label={t('tools.waterLabel')} value={waterPerDecimal} onChange={setWaterPerDecimal} />

        {calc.valid ? (
          <View style={[styles.results, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
            <ResultRow label={t('tools.dosePerTank')} value={`${trimNum(calc.perTank)} ml / g`} strong />
            <ResultRow label={t('tools.tanksNeeded')} value={`${calc.tanks}`} />
            <ResultRow label={t('tools.totalProduct')} value={`${trimNum(calc.totalProduct)} ml / g`} />
            <ResultRow label={t('tools.totalWater')} value={`${trimNum(calc.totalWater)} L`} />
          </View>
        ) : null}

        <View style={styles.safetyRow}>
          <Icon name="shield-alert" size="lg" color={colors.statusSevere} />
          <Text style={[styles.safety, { color: colors.inkSoft }]}>{t('tools.doseSafety')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function trimNum(n: number): string {
  return Number.isInteger(n) ? `${n}` : n.toFixed(1);
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.field}>
      <SectionLabel>{label}</SectionLabel>
      <TextInput
        value={value}
        onChangeText={(v) => onChange(v.replace(/[^0-9.]/g, ''))}
        keyboardType="decimal-pad"
        style={[
          styles.input,
          { borderColor: colors.rule, color: colors.ink, backgroundColor: colors.paper },
        ]}
        placeholderTextColor={colors.inkMute}
      />
    </View>
  );
}

function ResultRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const colors = useColors();
  return (
    <View style={styles.resultRow}>
      <Text style={[styles.resultLabel, { color: colors.inkSoft }]}>{label}</Text>
      <Text
        style={[
          styles.resultValue,
          { color: strong ? colors.accent : colors.ink, fontSize: strong ? 22 : 17 },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  intro: { fontSize: 14, lineHeight: 20, marginBottom: 22 },
  field: { marginBottom: 18 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    fontWeight: '700',
  },
  results: { borderWidth: 1, borderRadius: 14, padding: 18, marginTop: 8, gap: 14 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultLabel: { fontSize: 14, fontWeight: '600', flex: 1 },
  resultValue: { fontWeight: '800' },
  safetyRow: { flexDirection: 'row', gap: 10, marginTop: 22, alignItems: 'flex-start' },
  safety: { flex: 1, fontSize: 13, lineHeight: 19 },
});
