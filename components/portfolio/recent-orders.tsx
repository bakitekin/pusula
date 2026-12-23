import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { formatQty } from '@/components/trade/quantity';
import { useAccount, type Order } from '@/lib/account';
import { getAsset } from '@/lib/market/assets';
import { formatPrice, usd } from '@/lib/market/format';
import { colors, layout, radius, spacing } from '@/lib/theme';

import { EmptyState } from './empty-state';
import { formatOrderTime } from './order-time';
import { SectionHeader } from './section-header';

/** How many orders the list shows; older ones stay in memory but off screen. */
const LIMIT = 20;

/** "Son işlemler": demo orders, newest first, with their real outcome. */
export const RecentOrders = () => {
  const { orders } = useAccount();
  const list = [...orders].sort((a, b) => b.at - a.at).slice(0, LIMIT);

  return (
    <View>
      <SectionHeader
        title="Son işlemler"
        note={orders.length > LIMIT ? `Son ${LIMIT} işlem` : undefined}
      />
      {list.length === 0 ? (
        <View style={styles.empty}>
          <EmptyState
            icon="clock.arrow.circlepath"
            materialIcon="history"
            title="Henüz işlem yok"
            body="Bir varlığın sayfasından Al veya Sat ile demo emir verdiğinde burada görünür."
          />
        </View>
      ) : (
        list.map((o, i) => (
          <View key={o.id}>
            {i > 0 ? <View style={styles.separator} /> : null}
            <OrderRow order={o} />
          </View>
        ))
      )}
    </View>
  );
};

const OrderRow = ({ order }: { order: Order }) => {
  const asset = getAsset(order.assetId);
  const buy = order.side === 'buy';
  const filled = order.status === 'filled';
  const sideLabel = buy ? 'Alış' : 'Satış';
  const qty = asset ? formatQty(order.quantity, asset) : String(order.quantity);
  const price = asset ? formatPrice(order.price, asset) : String(order.price);
  const total = usd(order.valueUsd);
  const time = formatOrderTime(order.at);
  const status = filled ? 'Gerçekleşti' : `Reddedildi — ${order.reason ?? 'Bilinmeyen neden'}`;

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${sideLabel}, ${asset?.name ?? order.assetId}, ${qty}, fiyat ${price}, toplam ${total}, ${time}. ${status}`}>
      <View style={[styles.sideMark, { backgroundColor: buy ? colors.selection : colors.surfaceElevated }]}>
        <SymbolView
          name={{ ios: buy ? 'plus' : 'minus', android: buy ? 'add' : 'remove' }}
          size={16}
          weight="bold"
          tintColor={buy ? colors.accent : colors.textPrimary}
        />
      </View>
      <View style={styles.body}>
        <View style={styles.line}>
          <Text style={styles.title}>
            {sideLabel} · {asset?.symbol ?? order.assetId}
          </Text>
          <Text style={[styles.total, !filled && styles.totalMuted]}>{total}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.meta}>
            {qty} · {price}
          </Text>
          <Text style={styles.meta}>{time}</Text>
        </View>
        <View style={styles.status}>
          <SymbolView
            name={{
              ios: filled ? 'checkmark.circle.fill' : 'xmark.octagon.fill',
              android: filled ? 'check_circle' : 'cancel',
            }}
            size={14}
            tintColor={filled ? colors.success : colors.danger}
          />
          <Text style={[styles.statusText, { color: filled ? colors.success : colors.danger }]}>
            {status}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  empty: { paddingVertical: spacing.xs },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginLeft: layout.inset + 36 + spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: layout.inset,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  sideMark: {
    width: 36,
    height: 36,
    borderRadius: radius.compact,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  body: { flex: 1, minWidth: 0, gap: 3 },
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: spacing.xs,
  },
  title: { color: colors.textPrimary, fontSize: 16, fontWeight: '600', flexShrink: 1 },
  total: { color: colors.textPrimary, fontSize: 16, fontWeight: '500', fontVariant: ['tabular-nums'] },
  totalMuted: { color: colors.textSecondary, textDecorationLine: 'line-through' },
  meta: { color: colors.textSecondary, fontSize: 14, fontVariant: ['tabular-nums'], flexShrink: 1 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
  statusText: { fontSize: 14, fontWeight: '500', flexShrink: 1 },
});
