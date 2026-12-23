import { Link, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';

import { formatQty } from '@/components/trade/quantity';
import { AssetMark } from '@/components/ui';
import type { Holding } from '@/lib/account';
import { formatPrice, usd } from '@/lib/market/format';
import { getAsset, useQuote } from '@/lib/market/store';
import { useAssetHref, useTradeHref } from '@/lib/nav';
import { classColors, colors, layout, spacing } from '@/lib/theme';

import { describeChange, SignedChange } from './signed-change';
import { fxQuoteId, valueHolding } from './valuation';

/**
 * One holding: mark, name, quantity and live quote, value in USD and the
 * unrealized gain since purchase. Subscribes only to its own asset (and the
 * USD/TRY or USD/JPY quote that converts it), so a tick elsewhere does not
 * re-render it. Tap opens the detail page in this tab; long-press offers Al /
 * Sat, which the detail page also has (INT-01).
 */
export const HoldingRow = ({ holding }: { holding: Holding }) => {
  const asset = getAsset(holding.assetId);
  const quote = useQuote(holding.assetId);
  // Always call the hook; a USD asset just listens to itself a second time.
  const fx = useQuote(asset ? (fxQuoteId(asset.quote) ?? asset.id) : holding.assetId);
  const assetHref = useAssetHref();
  const tradeHref = useTradeHref();
  const [pressed, setPressed] = useState(false);

  if (!asset) return null;
  const v = valueHolding(
    holding,
    quote?.price ?? asset.price,
    asset.quote === 'USD' ? 1 : fx?.price,
  );
  if (!v) return null;

  const qty = formatQty(v.quantity, asset);
  const price = formatPrice(v.price, asset);
  const value = usd(v.valueUsd);
  const gain = v.pnlUsd > -0.005;

  return (
    <Link href={assetHref(asset.id)} asChild>
      <Link.Trigger>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${asset.name}, ${qty}, fiyat ${price}, değer ${value}, ${gain ? 'kâr' : 'zarar'} ${describeChange(v.pnlUsd, v.pnlPercent)}`}
          accessibilityHint="Ayrıntıları açar. Al veya sat için basılı tut."
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}>
          {/* Link.Trigger drops function styles, so the pressed tint lives on an inner View. */}
          <View style={[styles.row, pressed && styles.pressed]}>
            <AssetMark asset={asset} size={40} />
            <View style={styles.body}>
              <View style={styles.line}>
                <Text style={styles.name} numberOfLines={2}>
                  {asset.name}
                </Text>
                <Text style={styles.value}>{value}</Text>
              </View>
              <View style={styles.line}>
                <Text style={styles.meta}>
                  {qty} · {price}
                </Text>
                <SignedChange valueUsd={v.pnlUsd} percent={v.pnlPercent} size="sm" />
              </View>
            </View>
          </View>
        </Pressable>
      </Link.Trigger>
      <Link.Preview />
      <Link.Menu>
        <Link.MenuAction icon="plus.circle" onPress={() => router.push(tradeHref(asset.id, 'buy'))}>
          Al
        </Link.MenuAction>
        <Link.MenuAction icon="minus.circle" onPress={() => router.push(tradeHref(asset.id, 'sell'))}>
          Sat
        </Link.MenuAction>
      </Link.Menu>
    </Link>
  );
};

/** Demo cash as its own line, so the total adds up visibly. Not tappable. */
export const CashRow = ({ cashUsd }: { cashUsd: number }) => {
  const value = usd(cashUsd);
  return (
    <View style={styles.row} accessible accessibilityLabel={`Nakit, demo, ${value} kullanılabilir`}>
      <AssetMark
        asset={{ tint: classColors.cash, symbolName: 'banknote.fill', materialName: 'payments' }}
        size={40}
      />
      <View style={styles.body}>
        <View style={styles.line}>
          <Text style={styles.name}>Nakit (demo)</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
        <Text style={styles.meta}>Alış için kullanılabilir demo bakiye</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: layout.inset,
    paddingVertical: 10,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  pressed: { backgroundColor: colors.surface },
  body: { flex: 1, minWidth: 0, gap: 3 },
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    columnGap: spacing.xs,
  },
  name: { color: colors.textPrimary, fontSize: 17, fontWeight: '600', flexShrink: 1 },
  value: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  meta: {
    color: colors.textSecondary,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
});
