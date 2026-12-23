import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedText } from '@/components/AnimatedText';
import { uiFont } from '@/components/font';
import { LABEL_ZONE, PriceChart } from '@/components/token/PriceChart';
import type { Asset, RangeId } from '@/lib/market/assets';
import { formatPrice } from '@/lib/market/format';
import { getRange } from '@/lib/market/series';
import { colors } from '@/lib/theme';

import { buildTimeLabels, measureAdvances, textWidth } from './chart-labels';
import { CHART_HEIGHT, PULSE_MS, PULSE_PERIOD_MS } from './layout';
import { NO_SCRUB, type ChartScrub } from './use-chart-scrub';

const TIME_FONT_SIZE = 14;
/** Box the scrub's time label is laid out in; it is centred on the crosshair. */
const LABEL_WIDTH = 150;
/** Breathing room kept between the time label and the screen edges. */
const LABEL_EDGE = 12;

export type AssetChartProps = {
  asset: Asset;
  range: RangeId;
  values: number[];
  /** The range finished below where it opened, so the glow turns warm. */
  losing: boolean;
  scrub: ChartScrub;
  width: number;
};

/**
 * The scrubbable price chart. Dragging across it reads past prices into the
 * header above; the time of the sample under the finger floats over the line.
 * The range picker and the header carry the same information without a gesture
 * (INT-01), and the chart summarises itself for VoiceOver.
 */
export const AssetChart = ({ asset, range, values, losing, scrub, width }: AssetChartProps) => {
  const { fontScale } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const spec = getRange(range);

  const [mountedAt] = useState(() => Date.now());
  const labels = useMemo(
    () => buildTimeLabels(spec.spanMs, values.length, mountedAt),
    [spec.spanMs, values.length, mountedAt],
  );

  // The label is a system text field, so it grows with Dynamic Type; the font
  // its width is measured with grows with it, which keeps the edge clamp exact.
  const timeFont = useMemo(
    () => uiFont({ fontSize: TIME_FONT_SIZE * fontScale, fontWeight: '500' }),
    [fontScale],
  );
  const timeAdvances = useMemo(
    () => measureAdvances(timeFont, labels.join('')),
    [timeFont, labels],
  );
  const labelWidth = LABEL_WIDTH * Math.max(1, fontScale);

  const timeText = useDerivedValue(() => {
    const i = scrub.index.value;
    return i === NO_SCRUB ? '' : (labels[i] ?? '');
  }, [labels]);

  const labelStyle = useAnimatedStyle(() => {
    // Centred on the hair, and held back only far enough to keep the text itself
    // on screen — clamping on the box would stop it well short of the edge.
    const half = textWidth(timeText.value, timeAdvances) / 2;
    const centre = Math.min(
      Math.max(scrub.x.value, LABEL_EDGE + half),
      width - LABEL_EDGE - half,
    );
    return {
      opacity: scrub.opacity.value,
      transform: [{ translateX: centre - labelWidth / 2 }],
    };
  }, [timeAdvances, width, labelWidth]);

  // 1 at rest. The ping runs on its own steady beat rather than off the feed, so
  // it reads as a heartbeat instead of fidgeting with every quote. With Reduce
  // Motion on it never starts: the marker stays as a still dot (MOT-03).
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) return;
    pulse.set(
      withRepeat(
        withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(1, { duration: PULSE_MS, easing: Easing.out(Easing.cubic) }),
          withDelay(PULSE_PERIOD_MS - PULSE_MS, withTiming(1, { duration: 0 })),
        ),
        -1,
        false,
      ),
    );
    return () => {
      // Back to rest, so a ping cut off mid-way does not leave a ring behind.
      cancelAnimation(pulse);
      pulse.set(1);
    };
  }, [pulse, reduceMotion]);

  const summary = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (const v of values) {
      if (v < min) min = v;
      if (v > max) max = v;
    }
    return `Fiyat grafiği, ${spec.period}. En düşük ${formatPrice(min, asset)}, en yüksek ${formatPrice(max, asset)}.`;
  }, [values, spec.period, asset]);

  return (
    <GestureDetector gesture={scrub.gesture}>
      <View
        style={styles.chart}
        accessible
        accessibilityRole="image"
        accessibilityLabel={summary}
        accessibilityHint="Aralığı grafiğin altındaki düğmelerle değiştirebilirsin.">
        <PriceChart
          values={values}
          width={width}
          height={CHART_HEIGHT}
          scrubX={scrub.x}
          scrubOpacity={scrub.opacity}
          pulse={pulse}
          losing={losing}
        />
        <Animated.View
          pointerEvents="none"
          style={[styles.timeLabel, { width: labelWidth }, labelStyle]}>
          <AnimatedText text={timeText} style={[styles.timeText, { width: labelWidth }]} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  chart: { height: CHART_HEIGHT },
  timeLabel: {
    position: 'absolute',
    top: 0,
    left: 0,
    minHeight: LABEL_ZONE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    color: colors.textSecondary,
    fontSize: TIME_FONT_SIZE,
    fontWeight: '500',
    textAlign: 'center',
  },
});
