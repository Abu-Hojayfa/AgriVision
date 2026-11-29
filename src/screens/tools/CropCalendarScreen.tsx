import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Icon } from '@/components/ui/Icon';
import { CROP_CALENDARS } from '@/data/farmTools';

export function CropCalendarScreen() {
  const colors = useColors();
  const t = useT();
  const [crop, setCrop] = useState(CROP_CALENDARS[0].crop);
  const cal = CROP_CALENDARS.find((c) => c.crop === crop) ?? CROP_CALENDARS[0];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.calendarEyebrow')} title={t('tools.calendarTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.intro, { color: colors.inkSoft }]}>{t('tools.calendarIntro')}</Text>
        <SegmentedControl
          options={CROP_CALENDARS.map((c) => ({ value: c.crop, label: c.crop }))}
          value={crop}
          onChange={setCrop}
        />
        <View style={{ height: 22 }} />
        {cal.windows.map((w, i) => (
          <View key={w.label} style={styles.row}>
            <View style={styles.rail}>
              <View style={[styles.dot, { backgroundColor: colors.accent }]} />
              {i < cal.windows.length - 1 ? (
                <View style={[styles.line, { backgroundColor: colors.rule }]} />
              ) : null}
            </View>
            <View style={[styles.card, { borderColor: colors.rule }]}>
              <View style={styles.cardHead}>
                <Icon name="calendar-clock-outline" size="md" color={colors.accent} />
                <Text style={[styles.label, { color: colors.ink }]}>{w.label}</Text>
                <Text style={[styles.stage, { color: colors.inkMute }]}>{w.stage}</Text>
              </View>
              <Text style={[styles.watch, { color: colors.inkSoft }]}>{w.watchFor}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  intro: { fontSize: 14, lineHeight: 20, marginBottom: 20 },
  row: { flexDirection: 'row', gap: 12 },
  rail: { alignItems: 'center', width: 14 },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 16 },
  line: { width: 2, flex: 1, marginTop: 4 },
  card: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 14, fontWeight: '800' },
  stage: { fontSize: 12, fontWeight: '600' },
  watch: { fontSize: 13, lineHeight: 19, marginTop: 8 },
});
