import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { ChangeBadge, DemoNotice } from '@/components/ui';
import type { OrderSide } from '@/lib/account';
import type { Asset } from '@/lib/market/assets';
import { formatPrice, grouped, usd } from '@/lib/market/format';
import { colors, controls, layout, radius, spacing } from '@/lib/theme';

import { AmountFigure } from './amount-figure';
import { groupTyped, type AmountMode, type TicketCheck } from './order-check';
import { formatQty, unitLabel } from './quantity';
import { UnitToggle } from './unit-toggle';

export type AmountPanelProps = {
  asset: Asset;
  price: number;
  changePercent: number;
  unitUsd: number;
  raw: string;
  mode: AmountMode;
  onModeChange: (mode: AmountMode) => void;
  side: OrderSide;
  cashUsd: number;
  held: number;
  onMax: () => void;
  /** Recovery when selling something not held: flip the ticket to Al. */
  onSwitchToBuy: () => void;
  check: TicketCheck;
  /** Reason of the last rejected attempt, until the input changes. */
  rejection: string | null;
  disabled: boolean;
};

/**
 * The other side of the amount: units when typing dollars, dollars when typing
 * units. If rounding to whole units changes the cost (FX), the real cost is
 * shown too, e.g. "≈ 92 EUR · $99.75". USD-based pairs show the TRY/JPY side.
 */
const convertedLine = ({ check, mode, asset, price }: AmountPanelProps, unit: string) => {
  if (check.quantity <= 0) return ' ';
  if (unit === 'USD') return `≈ ${grouped(check.quantity * price, 2)} ${asset.quote}`;
  if (mode === 'units') return `≈ ${usd(check.valueUsd)}`;
  const rounded = Math.abs(check.valueUsd - check.amount) >= 0.01;
  return `≈ ${formatQty(check.quantity, asset)}${rounded ? ` · ${usd(check.valueUsd)}` : ''}`;
};

/**
 * Everything above the keypad: live demo price, the typed amount with its
 * converted other side, the unit switch, what is available, and the inline
 * message — a hint, a validation error (FORM-04) or a rejection (FORM-09).
 */
export const AmountPanel = (p: AmountPanelProps) => {
  const { asset, mode, check, side } = p;
  const { width } = useWindowDimensions();
  const unit = unitLabel(asset);
  const typed = groupTyped(p.raw);
  const spoken = mode === 'usd' ? `Tutar ${typed} dolar` : `Miktar ${typed} ${unit}`;

  const priceText =
    asset.assetClass === 'forex'
      ? `1 ${unit} = ${formatPrice(p.price, asset)} ${asset.quote}`
      : `1 ${unit} = ${formatPrice(p.price, asset)}`;
  const priceUsd = asset.quote !== 'USD' && asset.assetClass !== 'forex' ? ` (≈ ${usd(p.unitUsd)})` : '';

  const converted = convertedLine(p, unit);

  const available =
    side === 'buy'
      ? { label: 'Kullanılabilir demo nakit', value: usd(p.cashUsd), a11y: 'Tüm demo nakdi kullan' }
      : {
          label: 'Elindeki',
          value: `${formatQty(p.held, asset)} · ${usd(p.held * p.unitUsd)}`,
          a11y: 'Elindekinin tümünü sat',
        };
  const maxDisabled = p.disabled || (side === 'buy' ? p.cashUsd <= 0 : p.held <= 0);

  const message = p.rejection
    ? { tone: 'error' as const, text: `Emir reddedildi: ${p.rejection} Tutarın korundu; düzeltip tekrar deneyebilirsin.` }
    : check.error
      ? { tone: 'error' as const, text: check.error }
      : check.amount <= 0
        ? {
            tone: 'hint' as const,
            text: side === 'buy' ? 'Almak istediğin tutarı ya da miktarı gir.' : 'Satmak istediğin tutarı ya da miktarı gir.',
          }
        : null;

  return (
    <View style={styles.wrap}>
      <View style={styles.priceBlock}>
        <View style={styles.priceRow}>
          <Text style={styles.price}>
            {priceText}
            {priceUsd}
          </Text>
          <ChangeBadge percent={p.changePercent} size="sm" />
        </View>
        <DemoNotice inset={false} />
      </View>

      <View style={styles.amountBlock}>
        <AmountFigure
          key={mode}
          raw={p.raw}
          prefix={mode === 'usd' ? '$' : ''}
          suffix={mode === 'usd' ? '' : unit}
          width={width - layout.inset * 2}
          accessibilityLabel={spoken}
        />
        <Text style={styles.converted}>{converted}</Text>
        {/* USD/TRY and USD/JPY are bought in dollars already: one unit is $1, so no switch. */}
        {unit !== 'USD' ? (
          <UnitToggle
            options={['USD', unit]}
            value={mode === 'usd' ? 0 : 1}
            onChange={(i) => p.onModeChange(i === 0 ? 'usd' : 'units')}
            accessibilityLabel="Tutar birimi"
            disabled={p.disabled}
          />
        ) : null}
      </View>

      <View style={styles.availableRow}>
        <View style={styles.availableText}>
          <Text style={styles.availableLabel}>{available.label}</Text>
          <Text style={styles.availableValue}>{available.value}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={available.a11y}
          accessibilityState={{ disabled: maxDisabled }}
          disabled={maxDisabled}
          onPress={p.onMax}
          style={({ pressed }) => [styles.max, pressed && styles.pressed, maxDisabled && styles.dim]}>
          <Text style={styles.maxLabel}>Tümü</Text>
        </Pressable>
      </View>

      <View style={styles.messageSlot} accessibilityLiveRegion="polite">
        {message ? (
          <View style={styles.message}>
            {message.tone === 'error' ? (
              <SymbolView
                name={{ ios: p.rejection ? 'xmark.octagon.fill' : 'exclamationmark.circle.fill', android: 'error' }}
                size={16}
                tintColor={colors.danger}
              />
            ) : null}
            <Text style={[styles.messageText, message.tone === 'error' && styles.messageError]}>
              {message.text}
            </Text>
          </View>
        ) : null}
        {side === 'sell' && p.held <= 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityHint={`İşlemi ${asset.symbol} alışına çevirir`}
            disabled={p.disabled}
            onPress={p.onSwitchToBuy}
            style={({ pressed }) => [styles.switchBuy, pressed && styles.pressed]}>
            <Text style={styles.maxLabel}>Alışa geç</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: layout.inset, gap: spacing.md, paddingVertical: spacing.sm },
  priceBlock: { alignItems: 'center', gap: spacing.xxs },
  priceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: spacing.xs,
  },
  price: { color: colors.textPrimary, fontSize: 15, fontWeight: '500', fontVariant: ['tabular-nums'] },
  amountBlock: { alignItems: 'center', gap: spacing.xs },
  converted: { color: colors.textSecondary, fontSize: 15, fontVariant: ['tabular-nums'], textAlign: 'center' },
  availableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    paddingLeft: spacing.md,
    borderRadius: radius.compact,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
  },
  availableText: { flex: 1, minWidth: 0 },
  availableLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '500' },
  availableValue: { color: colors.textPrimary, fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
  max: {
    minHeight: controls.minTouch,
    minWidth: controls.minTouch,
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    backgroundColor: colors.selection,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maxLabel: { color: colors.accent, fontSize: 15, fontWeight: '600' },
  pressed: { opacity: 0.7 },
  dim: { opacity: 0.4 },
  messageSlot: { minHeight: 40, justifyContent: 'center', alignItems: 'center', gap: spacing.xs },
  switchBuy: {
    minHeight: controls.minTouch,
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    backgroundColor: colors.selection,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs, justifyContent: 'center' },
  messageText: { color: colors.textSecondary, fontSize: 14, textAlign: 'center', flexShrink: 1 },
  messageError: { color: colors.danger, fontWeight: '500', textAlign: 'left' },
});
