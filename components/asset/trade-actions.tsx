import { router } from 'expo-router';
import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { OrderSide } from '@/lib/account';
import type { Asset } from '@/lib/market/assets';
import { useTradeHref } from '@/lib/nav';
import { colors, controls, layout, radius } from '@/lib/theme';

/** A second tap inside this window is the same intent, not a second sheet. */
const PUSH_GUARD_MS = 800;

export type TradeActionsProps = {
  asset: Asset;
  /** Whether the demo account holds any of this asset. */
  holds: boolean;
};

/**
 * Buy is the page's one dominant action (accent fill); sell sits beside it as
 * a quieter tonal button. They sit inline under the chart rather than floating,
 * so the native tab bar can never cover them (LAY-01).
 */
export const TradeActions = ({ asset, holds }: TradeActionsProps) => {
  const tradeHref = useTradeHref();
  const lastPush = useRef(0);

  const open = (side: OrderSide) => {
    const now = Date.now();
    if (now - lastPush.current < PUSH_GUARD_MS) return;
    lastPush.current = now;
    router.push(tradeHref(asset.id, side) as never);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${asset.symbol} al`}
          accessibilityHint="Demo alım formunu açar"
          onPress={() => open('buy')}
          style={({ pressed }) => [styles.button, styles.buy, pressed && styles.pressed]}>
          <Text style={[styles.label, styles.buyLabel]}>Al</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${asset.symbol} sat`}
          accessibilityHint="Demo satış formunu açar"
          onPress={() => open('sell')}
          style={({ pressed }) => [styles.button, styles.sell, pressed && styles.pressed]}>
          <Text style={[styles.label, styles.sellLabel]}>Sat</Text>
        </Pressable>
      </View>
      {holds ? null : (
        // Sat stays available (the trade sheet explains a rejected order), but
        // the user learns up front that there is nothing to sell yet.
        <Text style={styles.note}>
          Elinde {asset.symbol} yok; satış emri verebilmek için önce almalısın.
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: layout.inset, gap: 10 },
  row: { flexDirection: 'row', gap: 12 },
  button: {
    flex: 1,
    minHeight: controls.primaryButtonHeight,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buy: { flex: 1.6, backgroundColor: colors.accent },
  sell: { backgroundColor: colors.surfaceElevated },
  pressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  label: { fontSize: 17, fontWeight: '600' },
  buyLabel: { color: colors.onAccent },
  sellLabel: { color: colors.textPrimary },
  note: { color: colors.textSecondary, fontSize: 14, lineHeight: 19 },
});
