import { ScrollView, View, Text, Pressable, StyleSheet, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Icon, type IconName } from '@/components/ui/Icon';
import { HELP_PLACES, KRISHI_CALL_CENTRE, type HelpPlace } from '@/data/helpCenters';

const KIND_ICON: Record<HelpPlace['kind'], IconName> = {
  office: 'office-building-outline',
  officer: 'account-tie-outline',
  dealer: 'storefront-outline',
  clinic: 'medical-bag',
};

export function HelpScreen() {
  const colors = useColors();
  const t = useT();

  const offices = HELP_PLACES.filter((p) => p.kind !== 'dealer');
  const dealers = HELP_PLACES.filter((p) => p.kind === 'dealer');

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.helpEyebrow')} title={t('tools.helpTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* ── Krishi Call Centre ── */}
        <View style={[styles.callCard, { backgroundColor: colors.accent }]}>
          <View style={styles.callRow}>
            <View style={styles.callIconWrap}>
              <Icon name="phone" size={26} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.callTitle}>{t('tools.callCentreTitle')} · 16123</Text>
              <Text style={styles.callNote}>{KRISHI_CALL_CENTRE.note}</Text>
              <Text style={styles.callHours}>{KRISHI_CALL_CENTRE.hours}</Text>
            </View>
          </View>
          <Pressable
            style={styles.callBtn}
            onPress={() => Linking.openURL(`tel:${KRISHI_CALL_CENTRE.number}`)}
            accessibilityRole="button"
          >
            <Icon name="phone-outgoing" size="md" color={colors.accent} />
            <Text style={[styles.callBtnText, { color: colors.accent }]}>{t('tools.callBtn')}</Text>
          </Pressable>
        </View>

        {/* ── Offices & people ── */}
        <SectionLabel>{t('tools.placesTitle')}</SectionLabel>
        {offices.map((p) => (
          <PlaceCard key={p.id} place={p} />
        ))}

        {/* ── Dealers ── */}
        <View style={{ height: 20 }} />
        <SectionLabel>{t('tools.dealersTitle')}</SectionLabel>
        {dealers.map((p) => (
          <PlaceCard key={p.id} place={p} />
        ))}

        <Text style={[styles.note, { color: colors.inkMute }]}>{t('tools.sampleDataNote')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function PlaceCard({ place }: { place: HelpPlace }) {
  const colors = useColors();
  const t = useT();

  return (
    <View style={[styles.card, { borderColor: colors.rule, backgroundColor: colors.paper }]}>
      <View style={styles.cardRow}>
        <View style={[styles.iconWrap, { backgroundColor: colors.paperDeep }]}>
          <Icon name={KIND_ICON[place.kind]} size="lg" color={colors.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.ink }]}>{place.name}</Text>
          <Text style={[styles.detail, { color: colors.inkSoft }]}>{place.detail}</Text>
          {place.distanceKm != null ? (
            <Text style={[styles.distance, { color: colors.inkMute }]}>
              {place.distanceKm} {t('tools.kmAway')}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.actions}>
        {place.phone ? (
          <Pressable
            style={[styles.actionBtn, { borderColor: colors.accent }]}
            onPress={() => Linking.openURL(`tel:${place.phone}`)}
          >
            <Icon name="phone" size="sm" color={colors.accent} />
            <Text style={[styles.actionText, { color: colors.accent }]}>{t('tools.call')}</Text>
          </Pressable>
        ) : null}
        <Pressable
          style={[styles.actionBtn, { borderColor: colors.rule }]}
          onPress={() =>
            Linking.openURL(
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.mapQuery)}`,
            )
          }
        >
          <Icon name="map-marker-outline" size="sm" color={colors.inkSoft} />
          <Text style={[styles.actionText, { color: colors.inkSoft }]}>{t('tools.directions')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  callCard: { borderRadius: 16, padding: 18, marginBottom: 26 },
  callRow: { flexDirection: 'row', gap: 14 },
  callIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  callNote: { color: '#FFFFFFE6', fontSize: 13, lineHeight: 18, marginTop: 4 },
  callHours: { color: '#FFFFFF', fontSize: 12, fontWeight: '700', marginTop: 6 },
  callBtn: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  callBtnText: { fontSize: 15, fontWeight: '700' },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  cardRow: { flexDirection: 'row', gap: 12 },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 15, fontWeight: '700' },
  detail: { fontSize: 13, lineHeight: 18, marginTop: 3 },
  distance: { fontSize: 12, fontWeight: '600', marginTop: 6 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionText: { fontSize: 13, fontWeight: '700' },
  note: { fontSize: 12, lineHeight: 17, marginTop: 14 },
});
