import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { formatOrderTime } from '@/components/portfolio/order-time';
import { DemoNotice } from '@/components/ui';
import type { Order } from '@/lib/account';
import type { Asset } from '@/lib/market/assets';
import { formatPrice, usd } from '@/lib/market/format';
import { colors, layout, radius, spacing, type } from '@/lib/theme';

import { ActionButton } from './action-button';
import { formatQty } from './quantity';

export type TradeResultProps = {
  order: Order;
  asset: Asset;
  cashUsd: number;
  bottomInset: number;
  onClose: () => void;
  onPortfolio: () => void;
};

/**
 * The filled outcome. It says "demo" and shows exactly what was executed —
 * quantity, price, total — so the result is never mistaken for a real trade
 * (FORM-09). Entering animation follows the system Reduce Motion setting.
 */
export const TradeResult = ({ order, asset, cashUsd, bottomInset, onClose, onPortfolio }: TradeResultProps) => {
  const buy = order.side === 'buy';
  const rows: [string, string][] = [
    ['İşlem', buy ? 'Alış' : 'Satış'],
    ['Miktar', formatQty(order.quantity, asset)],
    ['Fiyat', formatPrice(order.price, asset)],
    ['Toplam', usd(order.valueUsd)],
    ['Kalan demo nakit', usd(cashUsd)],
    ['Zaman', formatOrderTime(order.at)],
  ];

  return (
    <View style={styles.flex}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <Animated.View entering={FadeInDown.duration(320)} style={styles.head}>
          <SymbolView
            name={{ ios: 'checkmark.circle.fill', android: 'check_circle' }}
            size={60}
            tintColor={colors.success}
          />
          <Text style={styles.title} accessibilityRole="header">
            Demo emrin gerçekleşti
          </Text>
          <Text style={styles.body}>
            {asset.name} {buy ? 'alışın' : 'satışın'} demo fiyattan işlendi. Gerçek para veya varlık
            kullanılmadı.
          </Text>
          <DemoNotice inset={false} />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(320).delay(80)} style={styles.card}>
          {rows.map(([label, value], i) => (
            <View
              key={label}
              style={[styles.row, i > 0 && styles.rowDivider]}
              accessible
              accessibilityLabel={`${label}: ${value}`}>
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowValue}>{value}</Text>
            </View>
          ))}
        </Animated.View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomInset }]}>
        <ActionButton label="Kapat" onPress={onClose} />
        <ActionButton
          label="Portföye git"
          variant="tinted"
          onPress={onPortfolio}
          accessibilityHint="Sayfayı kapatır ve Portföy sekmesini açar"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: layout.inset,
    paddingVertical: spacing.lg,
    gap: spacing.lg,
  },
  head: { alignItems: 'center', gap: spacing.xs },
  title: { ...type.title, color: colors.textPrimary, textAlign: 'center', marginTop: spacing.xs },
  body: { ...type.callout, color: colors.textSecondary, textAlign: 'center' },
  card: {
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    paddingHorizontal: layout.cardPadding,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  rowLabel: { ...type.callout, color: colors.textSecondary },
  rowValue: { ...type.callout, color: colors.textPrimary, fontWeight: '600', fontVariant: ['tabular-nums'] },
  footer: { paddingHorizontal: layout.inset, paddingTop: spacing.sm, gap: spacing.xs },
});
