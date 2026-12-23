import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AssetMark, ChangeBadge, Sparkline } from '@/components/ui';
import { toggleWatch, useAccount } from '@/lib/account';
import type { Asset } from '@/lib/market/assets';
import { formatPrice } from '@/lib/market/format';
import { useQuote } from '@/lib/market/store';
import { useAssetHref, useTradeHref } from '@/lib/nav';
import { colors, layout, radius, spacing, type } from '@/lib/theme';

export type FeaturedCardProps = {
  asset: Asset;
  /** Card width in pt; the rail scales it with the text size. */
  width: number;
};

const SPARK_HEIGHT = 44;

/**
 * A highlighted market on the Piyasalar rail: name, live price, 1D change and
 * a larger 1D trend. Tap opens the asset in this tab; long-press peeks it and
 * offers the same watchlist / trade actions as a row (INT-01: the detail page
 * has them too).
 */
export const FeaturedCard = ({ asset, width }: FeaturedCardProps) => {
  const quote = useQuote(asset.id);
  const assetHref = useAssetHref();
  const tradeHref = useTradeHref();
  const { watchlist } = useAccount();
  const watched = watchlist.includes(asset.id);
  const [pressed, setPressed] = useState(false);

  const price = formatPrice(quote.price, asset);
  const up = quote.changePercent >= 0;
  const change = `${up ? 'yüzde' : 'eksi yüzde'} ${Math.abs(quote.changePercent).toFixed(2)}`;

  return (
    <Link href={assetHref(asset.id)} asChild>
      <Link.Trigger>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${asset.name}, ${price}, günlük ${change}`}
          accessibilityHint="Ayrıntıları açar"
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}>
          {/* Link's Trigger drops function styles from its child, so the card
              lives on an inner View and the pressed state is tracked by hand. */}
          <View style={[styles.card, { width }, pressed && styles.pressed]}>
            <View style={styles.head}>
              <AssetMark asset={asset} size={32} />
              <View style={styles.titles}>
                <Text style={styles.name} numberOfLines={2}>
                  {asset.name}
                </Text>
                <Text style={styles.symbol} numberOfLines={1}>
                  {asset.symbol}
                </Text>
              </View>
            </View>

            <View style={styles.quote}>
              <Text style={styles.price}>{price}</Text>
              <View style={styles.changeRow}>
                <ChangeBadge percent={quote.changePercent} variant="filled" size="sm" />
                <Text style={styles.period}>1G</Text>
              </View>
            </View>

            <View
              accessible={false}
              importantForAccessibility="no-hide-descendants"
              style={styles.spark}>
              <Sparkline
                assetId={asset.id}
                width={width - layout.cardPadding * 2}
                height={SPARK_HEIGHT}
              />
            </View>
          </View>
        </Pressable>
      </Link.Trigger>
      <Link.Preview />
      <Link.Menu>
        <Link.MenuAction
          title={watched ? 'İzleme listesinden çıkar' : 'İzleme listesine ekle'}
          icon={watched ? 'star.slash' : 'star'}
          onPress={() => toggleWatch(asset.id)}
        />
        <Link.MenuAction
          title="Al"
          icon="plus.circle"
          onPress={() => router.push(tradeHref(asset.id, 'buy') as never)}
        />
        <Link.MenuAction
          title="Sat"
          icon="minus.circle"
          onPress={() => router.push(tradeHref(asset.id, 'sell') as never)}
        />
      </Link.Menu>
    </Link>
  );
};

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    padding: layout.cardPadding,
    gap: spacing.sm,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.surfaceElevated },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titles: { flex: 1, minWidth: 0 },
  name: { ...type.callout, fontWeight: '600', color: colors.textPrimary },
  symbol: { ...type.footnote, fontWeight: '400', color: colors.textSecondary, marginTop: 1 },
  quote: { gap: 6 },
  price: {
    ...type.title,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  changeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  period: { ...type.footnote, color: colors.textSecondary },
  spark: { marginTop: 'auto', paddingTop: spacing.xxs },
});
