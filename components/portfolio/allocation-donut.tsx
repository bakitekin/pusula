import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Easing, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors } from '@/lib/theme';

export type DonutSegment = { key: string; percent: number; color: string };

export type AllocationDonutProps = {
  segments: DonutSegment[];
  /** Big figure in the hole, e.g. the number of holdings. */
  centerValue: string;
  centerLabel: string;
  size?: number;
  stroke?: number;
};

/** Degrees left empty between neighbouring segments. */
const GAP = 3;

/**
 * Allocation ring drawn with Skia arcs. Decorative for screen readers — the
 * legend next to it states every class and percentage in text (COL-04), and
 * the card carries a spoken summary.
 */
export const AllocationDonut = ({
  segments,
  centerValue,
  centerLabel,
  size = 128,
  stroke = 16,
}: AllocationDonutProps) => {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [progress]);

  const visible = segments.filter((s) => s.percent > 0.05);
  const gap = visible.length > 1 ? GAP : 0;
  const oval = Skia.XYWHRect(stroke / 2, stroke / 2, size - stroke, size - stroke);

  let start = -90;
  const arcs = visible.map((s) => {
    const sweep = (s.percent / 100) * 360;
    const from = start + gap / 2;
    start += sweep;
    const path = Skia.PathBuilder.Make()
      .addArc(oval, from, Math.max(sweep - gap, 0.5))
      .build();
    return { key: s.key, color: s.color, path };
  });

  const track = Skia.PathBuilder.Make().addArc(oval, 0, 359.9).build();

  return (
    <View
      style={{ width: size, height: size }}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Path path={track} style="stroke" strokeWidth={stroke} color={colors.surfaceElevated} />
        {arcs.map((a) => (
          <Path
            key={a.key}
            path={a.path}
            style="stroke"
            strokeWidth={stroke}
            strokeCap="butt"
            color={a.color}
            end={progress}
          />
        ))}
      </Canvas>
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.value} maxFontSizeMultiplier={1.3}>
          {centerValue}
        </Text>
        <Text style={styles.label} maxFontSizeMultiplier={1.3}>
          {centerLabel}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  value: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  label: { color: colors.textSecondary, fontSize: 13, fontWeight: '500' },
});
