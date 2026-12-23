import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toggleWatch, useAccount } from '@/lib/account';
import { ASSET_CLASS_LABEL, type Asset } from '@/lib/market/assets';
import { formatPrice } from '@/lib/market/format';
import { useQuote } from '@/lib/market/store';
import { useAssetHref, useTradeHref } from '@/lib/nav';
import { colors, layout } from '@/lib/theme';

import { AssetMark } from './asset-mark';
import { ChangeBadge } from './change-badge';
import { Sparkline } from './sparkline';

export type AssetRowProps = {
  asset: Asset;
  /** Show the 1D sparkline between the name and the price. */
  showSparkline?: boolean;
  /** Optional rank shown before the mark (top movers lists). */
  rank?: number;
  /** Replaces the subtitle (defaults to "SYMBOL · Kripto"). */
  subtitle?: string;
};

/** How long a ticked price keeps its up/down tint. */
const FLASH_MS = 650;

/**
 * The standard asset row: mark, name, live price and 1D change. Tapping pushes
 * the asset inside the current tab; long-press opens a preview with watchlist
 * and trade actions (the same actions exist on the detail page — INT-01).
 */
export const AssetRow = ({ asset, showSparkline = true, rank, subtitle }: AssetRowProps) => {
  const quote = useQuote(asset.id);
  const assetHref = useAssetHref();
  const tradeHref = useTradeHref();
  const { watchlist } = useAccount();
  const watched = watchlist.includes(asset.id);

  const [pressed, setPressed] = useState(false);
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (quote.version === 0 || quote.direction === 0) return;
    setFlash(quote.direction);
    const t = setTimeout(() => setFlash(0), FLASH_MS);
    return () => clearTimeout(t);
  }, [quote.version, quote.direction]);

  const price = formatPrice(quote.price, asset);
  const up = quote.changePercent >= 0;

  return (
    <Link href={assetHref(asset.id)} asChild>
      <Link.Trigger>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${rank != null ? `${rank}. sıra, ` : ''}${asset.name}, ${price}, ${up ? 'yüzde' : 'eksi yüzde'} ${Math.abs(quote.changePercent).toFixed(2)}`}
          accessibilityHint="Ayrıntıları açar"
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}>
          {/* Link's Trigger drops function styles from its child, so layout lives
              on an inner View and the pressed state is tracked by hand. */}
          <View style={[styles.row, pressed && styles.pressed]}>
          {rank != null ? <Text style={styles.rank}>{rank}</Text> : null}
          <AssetMark asset={asset} size={40} />
          <View style={styles.body}>
            <Text style={styles.name} numberOfLines={1}>
              {asset.name}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle ?? `${asset.symbol} · ${ASSET_CLASS_LABEL[asset.assetClass]}`}
            </Text>
          </View>
          {showSparkline ? <Sparkline assetId={asset.id} /> : null}
          <View style={styles.right}>
            <Text
              style={[
                styles.price,
                flash > 0 && { color: colors.up },
                flash < 0 && { color: colors.down },
              ]}
              numberOfLines={1}>
              {price}
            </Text>
            <ChangeBadge percent={quote.changePercent} size="sm" />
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
        <Link.MenuAction title="Al" icon="plus.circle" onPress={() => goTrade(tradeHref(asset.id, 'buy'))} />
        <Link.MenuAction title="Sat" icon="minus.circle" onPress={() => goTrade(tradeHref(asset.id, 'sell'))} />
      </Link.Menu>
    </Link>
  );
};

// Menu actions run outside the Link's own navigation, so push imperatively.
const goTrade = (href: string) => router.push(href as never);

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: layout.inset,
    paddingVertical: 10,
    gap: 12,
    backgroundColor: colors.background,
  },
  pressed: { backgroundColor: colors.surface },
  rank: { width: 18, color: colors.textSecondary, fontSize: 13, textAlign: 'center' },
  body: { flex: 1, minWidth: 0 },
  name: { color: colors.textPrimary, fontSize: 17, fontWeight: '600' },
  subtitle: { color: colors.textSecondary, fontSize: 14, marginTop: 2 },
  right: { alignItems: 'flex-end', minWidth: 96, gap: 3 },
  price: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
});
