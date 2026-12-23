import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fxQuoteId, toUsdAt } from '@/components/portfolio/valuation';
import { placeDemoOrder, unitUsd, useAccount, type Order, type OrderSide } from '@/lib/account';
import type { Asset } from '@/lib/market/assets';
import { useQuote } from '@/lib/market/store';
import { useTabGroup } from '@/lib/nav';
import { colors, layout, motion, spacing } from '@/lib/theme';

import { ActionButton } from './action-button';
import { AmountPanel } from './amount-panel';
import {
  applyKey,
  checkTicket,
  convertInput,
  maxInputFor,
  modeDecimals,
  quantityFor,
  type AmountMode,
  type TicketInput,
} from './order-check';
import { formatQty, unitLabel } from './quantity';
import { TradeKeypad, type PadKey } from './trade-keypad';
import { TradeResult } from './trade-result';
import { TradeTopBar } from './trade-top-bar';

/** Simulated round trip, long enough that the processing state is visible (INT-04). */
const PROCESSING_MS = 600;
const PORTFOLIO_HREF = '/(portfolio)/portfolio';

type Phase = 'edit' | 'processing' | 'done';

const selection = () => Haptics.selectionAsync().catch(() => {});

/**
 * The demo order ticket: side, amount in USD or units, live price, inline
 * validation, a guarded submit with a visible processing state, then either a
 * filled result or the rejection reason with the input kept (FORM-04/09,
 * INT-05/08).
 */
export const TradeTicket = ({ asset, initialSide }: { asset: Asset; initialSide: OrderSide }) => {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const group = useTabGroup();
  const { cashUsd, holdings } = useAccount();

  const quote = useQuote(asset.id);
  const fxId = fxQuoteId(asset.quote);
  const fx = useQuote(fxId ?? asset.id);
  const price = quote?.price ?? asset.price;
  const unitPrice = toUsdAt(price, asset.quote, fxId ? fx?.price : 1);
  const held = holdings.find((h) => h.assetId === asset.id)?.quantity ?? 0;
  const unitsOnly = unitLabel(asset) === 'USD';

  const [side, setSide] = useState<OrderSide>(initialSide);
  const [mode, setMode] = useState<AmountMode>(unitsOnly || initialSide === 'sell' ? 'units' : 'usd');
  const [raw, setRaw] = useState('');
  const [maxIntent, setMaxIntent] = useState(false);
  const [phase, setPhase] = useState<Phase>('edit');
  const [filled, setFilled] = useState<Order | null>(null);
  const [rejection, setRejection] = useState<string | null>(null);

  // A ref, not state: two taps in the same frame must not both get through (INT-08).
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Closing the sheet mid-processing cancels the order instead of placing it unseen.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const base: TicketInput = { raw, mode, side, asset, unitUsd: unitPrice, cashUsd, held, maxIntent };
  // After "Tümü" the field follows the live maximum, so what is shown is what gets ordered.
  const shownRaw = maxIntent ? maxInputFor(base, mode) : raw;
  const input: TicketInput = { ...base, raw: shownRaw };
  const check = checkTicket(input);
  const processing = phase === 'processing';

  const edit = (next: string) => {
    setRaw(next);
    setMaxIntent(false);
    setRejection(null);
  };

  const onKey = (key: PadKey) => {
    const next = applyKey(shownRaw, key, modeDecimals(mode, asset));
    if (next !== shownRaw) edit(next);
  };

  const onClear = () => {
    if (shownRaw === '') return;
    edit('');
    selection();
  };

  const onMax = () => {
    setRaw(maxInputFor(base, mode));
    setMaxIntent(true);
    setRejection(null);
    selection();
  };

  const onModeChange = (to: AmountMode) => {
    setRaw(convertInput(input, to));
    setMode(to);
    setRejection(null);
    selection();
  };

  const onSideChange = (to: OrderSide) => {
    if (maxIntent) setRaw(shownRaw);
    setMaxIntent(false);
    setSide(to);
    setRejection(null);
    selection();
  };

  const submit = () => {
    if (busy.current || !check.ready || phase !== 'edit') return;
    busy.current = true;
    setPhase('processing');
    setRejection(null);

    timer.current = setTimeout(() => {
      timer.current = null;
      // Re-derive the quantity at execution time from the freshest demo quote.
      const quantity = quantityFor({ ...input, unitUsd: unitUsd(asset.id) });
      const order = placeDemoOrder(asset.id, side, quantity);
      busy.current = false;

      if (order.status === 'filled') {
        setFilled(order);
        setPhase('done');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        AccessibilityInfo.announceForAccessibility(
          `Demo emrin gerçekleşti. ${formatQty(order.quantity, asset)} ${side === 'buy' ? 'alındı' : 'satıldı'}.`,
        );
      } else {
        const reason = order.reason ?? 'Bilinmeyen bir neden.';
        setRejection(reason);
        setPhase('edit');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        AccessibilityInfo.announceForAccessibility(`Emir reddedildi. ${reason}`);
      }
    }, PROCESSING_MS);
  };

  const close = () => router.back();

  const goPortfolio = () => {
    if (group === '(portfolio)') {
      router.dismissTo(PORTFOLIO_HREF);
      return;
    }
    // Dismiss the sheet first so it doesn't stay presented over the old tab.
    router.back();
    setTimeout(() => router.navigate(PORTFOLIO_HREF), motion.transitionMs + 30);
  };

  const bottom = Math.max(insets.bottom, spacing.md);
  const keyHeight = height < 700 ? 46 : height < 800 ? 52 : 58;
  const verb = side === 'buy' ? 'al' : 'sat';

  return (
    // collapsable={false}: on iOS 26 react-native-screens looks for a ScrollView among the
    // sheet's direct children and resizes it; a flattened root exposes every child to that.
    <View style={styles.sheet} collapsable={false}>
      <Stack.Screen options={{ gestureEnabled: !processing }} />
      <TradeTopBar
        title={`${asset.symbol} ${verb}`}
        subtitle={asset.name}
        onClose={close}
        closeDisabled={processing}
        side={phase === 'done' ? undefined : side}
        onSideChange={onSideChange}
        sideDisabled={processing}
      />

      {phase === 'done' && filled ? (
        <TradeResult
          order={filled}
          asset={asset}
          cashUsd={cashUsd}
          bottomInset={bottom}
          onClose={close}
          onPortfolio={goPortfolio}
        />
      ) : (
        <>
          <ScrollView style={styles.flex} contentContainerStyle={styles.scrollContent}>
            <AmountPanel
              asset={asset}
              price={price}
              changePercent={quote?.changePercent ?? asset.changes['1D']}
              unitUsd={unitPrice}
              raw={shownRaw}
              mode={mode}
              onModeChange={onModeChange}
              side={side}
              cashUsd={cashUsd}
              held={held}
              onMax={onMax}
              onSwitchToBuy={() => onSideChange('buy')}
              check={check}
              rejection={rejection}
              disabled={processing}
            />
          </ScrollView>

          <View style={[styles.bottom, { paddingBottom: bottom }]} collapsable={false}>
            <TradeKeypad
              onKey={onKey}
              onClear={onClear}
              disabled={processing}
              decimalDisabled={modeDecimals(mode, asset) === 0}
              keyHeight={keyHeight}
            />
            <View style={styles.actions}>
              <ActionButton
                label={
                  processing
                    ? 'Emir işleniyor…'
                    : side === 'buy'
                      ? 'Alış emrini onayla'
                      : 'Satış emrini onayla'
                }
                onPress={submit}
                disabled={!check.ready}
                loading={processing}
                // VoiceOver doesn't speak the inline message on its own; the hint carries it.
                accessibilityHint={rejection ?? check.error ?? undefined}
              />
              <Text style={styles.demoNote}>
                Demo işlem: gerçek para kullanılmaz, emir hiçbir piyasaya iletilmez.
              </Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center' },
  bottom: { gap: spacing.xs },
  actions: { paddingHorizontal: layout.inset, gap: spacing.xs },
  demoNote: { color: colors.textSecondary, fontSize: 13, textAlign: 'center' },
});
