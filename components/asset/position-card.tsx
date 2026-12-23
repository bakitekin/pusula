import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, useWindowDimensions, View, type ViewStyle } from 'react-native';

import { toUsd, type Holding } from '@/lib/account';
import type { Asset } from '@/lib/market/assets';
import { formatPercent, formatPrice, usd } from '@/lib/market/format';
import { useQuote } from '@/lib/market/store';
import { colors, layout, radius } from '@/lib/theme';

import { SINGLE_COLUMN_FONT_SCALE } from './layout';
import { formatMoney, formatMoneyChange, formatQuantity, unitLabel } from './units';

export type PositionCardProps = {
  asset: Asset;
  holding: Holding;
};

/**
 * "Pozisyonun": what the demo account holds of this asset, valued at the live
 * demo quote. Values are shown in the asset's own currency, with the USD
 * equivalent alongside when that currency is not USD.
 */
export const PositionCard = ({ asset, holding }: PositionCardProps) => {
  const quote = useQuote(asset.id);
  const { fontScale } = useWindowDimensions();
  // At the largest text sizes one column reads better than two cramped ones.
  const column: ViewStyle = { width: fontScale > SINGLE_COLUMN_FONT_SCALE ? '100%' : '50%' };

  const value = holding.quantity * quote.price;
  const cost = holding.quantity * holding.avgCost;
  const pnl = value - cost;
  const pnlPercent = cost > 0 ? (pnl / cost) * 100 : 0;
  const up = pnl >= 0;
  const tone = up ? colors.up : colors.down;
  const foreign = asset.quote !== 'USD';

  const quantity = `${formatQuantity(holding.quantity)} ${unitLabel(asset)}`;
  const valueText = formatMoney(value, asset);
  const valueUsd = usd(toUsd(value, asset.quote));
  const pnlText = `${formatMoneyChange(pnl, asset)} (${formatPercent(pnlPercent)})`;

  return (
    <View style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        Pozisyonun
      </Text>

      <View style={styles.grid}>
        <Cell style={column} label="Miktar" value={quantity} />
        <Cell
          style={column}
          label="Güncel değer"
          value={valueText}
          detail={foreign ? `≈ ${valueUsd}` : undefined}
          accessibilityValue={foreign ? `${valueText}, yaklaşık ${valueUsd}` : valueText}
        />
        <Cell style={column} label="Ortalama maliyet" value={formatPrice(holding.avgCost, asset)} />
        <View
          style={[styles.cell, column]}
          accessible
          accessibilityLabel={`Gerçekleşmemiş kâr zarar: ${up ? 'kâr' : 'zarar'} ${pnlText}`}>
          <Text style={styles.label}>Gerçekleşmemiş K/Z</Text>
          <View style={styles.pnlRow}>
            <SymbolView
              name={{
                ios: up ? 'arrowtriangle.up.fill' : 'arrowtriangle.down.fill',
                android: up ? 'arrow_drop_up' : 'arrow_drop_down',
              }}
              size={10}
              tintColor={tone}
            />
            <Text style={[styles.value, styles.pnl, { color: tone }]}>{pnlText}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

type CellProps = {
  style: ViewStyle;
  label: string;
  value: string;
  detail?: string;
  accessibilityValue?: string;
};

const Cell = ({ style, label, value, detail, accessibilityValue }: CellProps) => (
  <View style={[styles.cell, style]} accessible accessibilityLabel={`${label}: ${accessibilityValue ?? value}`}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
    {detail ? <Text style={styles.detail}>{detail}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: layout.inset,
    padding: layout.cardPadding,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    gap: 14,
  },
  title: { color: colors.textPrimary, fontSize: 17, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  // A long value wraps inside its cell rather than being cut.
  cell: { paddingRight: 12, gap: 3 },
  label: { color: colors.textSecondary, fontSize: 14 },
  value: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  detail: { color: colors.textSecondary, fontSize: 14, fontVariant: ['tabular-nums'] },
  pnlRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  pnl: { flexShrink: 1 },
});
