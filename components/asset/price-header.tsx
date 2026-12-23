import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type TextStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { AmountDisplay } from '@/components/amount/AmountDisplay';
import { AnimatedText } from '@/components/AnimatedText';
import { uiFont } from '@/components/font';
import { AssetMark } from '@/components/ui';
import { ASSET_CLASS_LABEL, type Asset } from '@/lib/market/assets';
import { currencyAffix, formatChange, formatPercent, formatPrice } from '@/lib/market/format';
import { useQuote } from '@/lib/market/store';
import { colors, layout, type as typeScale } from '@/lib/theme';

/** The quote grows with Dynamic Type up to here; past it, it already dominates the page. */
const MAX_PRICE_SCALE = 1.35;
/** Canvas height per point of font size — tall enough for a digit to roll clear of the band. */
const PRICE_LINE = 1.4;
const CHANGE_FONT_SIZE = 16;
const CARET_SIZE = 11;

export type PriceHeaderProps = {
  asset: Asset;
  /** Live demo quote, fed from the shared store so it matches every list row. */
  live: SharedValue<number>;
  /** Direction of the last tick: 1 up, -1 down, 0 none. */
  direction: SharedValue<number>;
  /** What the header shows: the live quote, or the sample under the finger. */
  shown: SharedValue<number>;
  scrubbing: SharedValue<boolean>;
  /** Price the selected range is measured from. */
  open: number;
  /** Turkish period after the change: "Bugün", "Son 1 hafta"… */
  period: string;
};

/**
 * Name, class and the big rolling price, then the change over the selected
 * range. While a finger is on the chart the same slots show the scrubbed
 * sample instead, read on the UI thread so the scrub never waits on React.
 */
export const PriceHeader = ({
  asset,
  live,
  direction,
  shown,
  scrubbing,
  open,
  period,
}: PriceHeaderProps) => {
  const quote = useQuote(asset.id);
  const { width, fontScale } = useWindowDimensions();

  // Every tick of the shared feed lands in the shared values the rolling
  // display reads. Direction first, so the digits that roll pick up its tint.
  useEffect(() => {
    direction.set(quote.direction);
    live.set(quote.price);
  }, [quote, live, direction]);

  const priceScale = Math.min(Math.max(fontScale, 1), MAX_PRICE_SCALE);
  const priceSize = Math.round(typeScale.metric.fontSize * priceScale);
  const font = useMemo(() => uiFont({ fontSize: priceSize, fontWeight: '600' }), [priceSize]);
  const prefix = currencyAffix(asset).prefix;

  const decimals = asset.decimals;
  // Ungrouped: the rolling display inserts its own separators.
  const priceText = useDerivedValue(() => shown.value.toFixed(decimals), [decimals]);
  // Reading history is not a tick, so scrubbed digits roll without the tint.
  const flashSign = useDerivedValue(() => (scrubbing.value ? 0 : direction.value));

  // At rest: the change against the range's open, rendered by React so it wraps
  // and scales like any other text.
  const delta = quote.price - open;
  const percent = open > 0 ? (delta / open) * 100 : 0;
  const up = delta >= 0;
  const changeText = `${formatChange(delta, asset)} (${formatPercent(percent)})`;

  // While scrubbing: the same figure for the sample under the finger.
  const assetClass = asset.assetClass;
  const currency = asset.quote;
  const scrubText = useDerivedValue(() => {
    const d = shown.value - open;
    const p = open > 0 ? (d / open) * 100 : 0;
    const fmt = { assetClass, quote: currency, decimals };
    return `${formatChange(d, fmt)} (${formatPercent(p)})`;
  }, [open, assetClass, currency, decimals]);
  const rising = useDerivedValue(() => (shown.value >= open ? 1 : 0), [open]);

  const restStyle = useAnimatedStyle(() => ({ opacity: scrubbing.value ? 0 : 1 }));
  const scrubStyle = useAnimatedStyle(() => ({ opacity: scrubbing.value ? 1 : 0 }));
  const scrubColor = useAnimatedStyle(() => ({ color: rising.value ? colors.up : colors.down }));
  const upCaret = useAnimatedStyle(() => ({ opacity: rising.value }));
  const downCaret = useAnimatedStyle(() => ({ opacity: 1 - rising.value }));

  const priceLabel = formatPrice(quote.price, asset);

  return (
    <View style={styles.wrap}>
      <View style={styles.identity}>
        <AssetMark asset={asset} size={36} />
        <View style={styles.identityText}>
          <Text style={styles.name} accessibilityRole="header">
            {asset.name}
          </Text>
          <Text style={styles.meta}>
            {asset.symbol} · {ASSET_CLASS_LABEL[asset.assetClass]}
          </Text>
        </View>
      </View>

      {/* The rolling digits are drawn on a canvas VoiceOver cannot read, so the
          wrapper carries the same quote as text. */}
      <View accessible accessibilityLabel={`Demo fiyat: ${priceLabel}`}>
        <AmountDisplay
          value={priceText}
          flashSign={flashSign}
          font={font}
          prefix={prefix}
          tabular
          width={width}
          height={Math.round(priceSize * PRICE_LINE)}
          maxWidth={width - layout.inset * 2}
          align="left"
        />
      </View>

      <View style={styles.change}>
        <Animated.View
          style={[styles.changeRest, restStyle]}
          accessible
          accessibilityLabel={`${period}: ${up ? 'yükseliş' : 'düşüş'} ${changeText}`}>
          <SymbolView
            name={{
              ios: up ? 'arrowtriangle.up.fill' : 'arrowtriangle.down.fill',
              android: up ? 'arrow_drop_up' : 'arrow_drop_down',
            }}
            size={CARET_SIZE}
            tintColor={up ? colors.up : colors.down}
          />
          <Text style={[styles.changeValue, { color: up ? colors.up : colors.down }]}>
            {changeText}
          </Text>
          <Text style={styles.period}>{period}</Text>
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.changeScrub, scrubStyle]}>
          <View style={styles.caret}>
            <Animated.View style={[styles.caretLayer, upCaret]}>
              <SymbolView
                name={{ ios: 'arrowtriangle.up.fill', android: 'arrow_drop_up' }}
                size={CARET_SIZE}
                tintColor={colors.up}
              />
            </Animated.View>
            <Animated.View style={[styles.caretLayer, downCaret]}>
              <SymbolView
                name={{ ios: 'arrowtriangle.down.fill', android: 'arrow_drop_down' }}
                size={CARET_SIZE}
                tintColor={colors.down}
              />
            </Animated.View>
          </View>
          <AnimatedText
            text={scrubText}
            style={[styles.changeValue, styles.scrubValue, scrubColor] as StyleProp<TextStyle>}
          />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Above the chart's glow, which bleeds upwards past the plot, so the change
  // text stays at full contrast while the light still shows behind it.
  wrap: { gap: 6, zIndex: 1 },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: layout.inset,
    marginBottom: 4,
  },
  identityText: { flex: 1, minWidth: 0 },
  name: { color: colors.textPrimary, fontSize: 17, fontWeight: '600' },
  meta: { color: colors.textSecondary, fontSize: 14, marginTop: 2 },

  change: { paddingHorizontal: layout.inset },
  changeRest: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 6,
    rowGap: 2,
  },
  changeValue: {
    fontSize: CHANGE_FONT_SIZE,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  period: { color: colors.textSecondary, fontSize: CHANGE_FONT_SIZE },
  changeScrub: {
    position: 'absolute',
    top: 0,
    left: layout.inset,
    right: layout.inset,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  caret: { width: CARET_SIZE + 2, height: CARET_SIZE + 6 },
  caretLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrubValue: { flex: 1 },
});
