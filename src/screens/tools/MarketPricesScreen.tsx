import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Icon } from '@/components/ui/Icon';
import { MARKET_PRICES } from '@/data/farmTools';

export function MarketPricesScreen() {
  const colors = useColors();
  const t = useT();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.marketEyebrow')} title={t('tools.marketTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.market, { color: colors.inkMute }]}>{t('tools.marketMarket')}</Text>
        {MARKET_PRICES.map((p) => {
          const up = p.changePct > 0;
          const flat = p.changePct === 0;
          const tint = flat ? colors.inkMute : up ? '#2E7D32' : '#C62828';
          return (
            <View key={p.item} style={[styles.row, { borderColor: colors.rule }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.item, { color: colors.ink }]}>{p.item}</Text>
                <Text style={[styles.unit, { color: colors.inkMute }]}>
                  {t('tools.marketPer')} {p.unit}
                </Text>
              </View>
              <View style={styles.priceBox}>
                <Text style={[styles.price, { color: colors.ink }]}>৳{p.priceBdt}</Text>
                <View style={styles.changeRow}>
                  <Icon
                    name={flat ? 'minus' : up ? 'arrow-up' : 'arrow-down'}
                    size="xs"
                    color={tint}
                  />
                  <Text style={[styles.change, { color: tint }]}>
                    {flat ? '0%' : `${up ? '+' : ''}${p.changePct}%`}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
        <Text style={[styles.note, { color: colors.inkMute }]}>{t('tools.marketNote')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  market: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  item: { fontSize: 15, fontWeight: '700' },
  unit: { fontSize: 12, marginTop: 2 },
  priceBox: { alignItems: 'flex-end' },
  price: { fontSize: 19, fontWeight: '800' },
  changeRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 },
  change: { fontSize: 12, fontWeight: '700' },
  note: { fontSize: 12, lineHeight: 17, marginTop: 12 },
});
