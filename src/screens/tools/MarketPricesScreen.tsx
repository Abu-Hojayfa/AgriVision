import { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Icon } from '@/components/ui/Icon';
import {
  DHAKA_MARKET,
  nearestMarket,
  pricesForMarket,
  type Market,
  type MarketPrice,
} from '@/data/farmTools';
import { getCurrentLocation } from '@/lib/location';

/**
 * Prices follow the user: the divisional wholesale market nearest to the
 * detected location is shown. When location can't be detected, the list
 * falls back to Dhaka (Karwan Bazar) and says so.
 */
export function MarketPricesScreen() {
  const colors = useColors();
  const t = useT();
  const [market, setMarket] = useState<Market | null>(null);
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [usedFallback, setUsedFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loc = await getCurrentLocation();
      if (cancelled) return;
      if (loc.isDetected) {
        const m = nearestMarket(loc.latitude, loc.longitude);
        setMarket(m);
        setPrices(pricesForMarket(m));
        setUsedFallback(false);
      } else {
        setMarket(DHAKA_MARKET);
        setPrices(pricesForMarket(DHAKA_MARKET));
        setUsedFallback(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top']}>
      <ScreenHeader eyebrow={t('tools.marketEyebrow')} title={t('tools.marketTitle')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {market === null ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.accent} />
            <Text style={[styles.market, { color: colors.inkMute }]}>
              {t('tools.sprayChecking')}
            </Text>
          </View>
        ) : (
          <>
            <Text style={[styles.market, { color: colors.inkMute }]}>{market.name}</Text>
            <Text style={[styles.marketNote2, { color: colors.accent }]}>
              {usedFallback ? t('tools.marketFallback') : t('tools.marketNearest')}
            </Text>
            {prices.map((p) => {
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
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  loading: { alignItems: 'center', paddingTop: 80, gap: 14 },
  market: { fontSize: 13, fontWeight: '800', letterSpacing: 0.6 },
  marketNote2: { fontSize: 12, fontWeight: '700', marginTop: 4, marginBottom: 14 },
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
