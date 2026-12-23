import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { colors, controls, radius } from '@/lib/theme';

const HEIGHT = 36;
/** Vertical slop so the 36 pt pill still has a 44 pt touch target. */
const SLOP = { top: (controls.minTouch - HEIGHT) / 2, bottom: (controls.minTouch - HEIGHT) / 2 };

export type UnitToggleProps = {
  options: [string, string];
  value: 0 | 1;
  onChange: (index: 0 | 1) => void;
  /** Spoken name of the choice, e.g. "Tutar birimi". */
  accessibilityLabel: string;
  disabled?: boolean;
};

/**
 * Two-way pill switch for the amount unit (USD ↔ asset units). The thumb width
 * follows the measured track, so longer labels and Dynamic Type still fit.
 * Under Reduce Motion the thumb jumps instead of springing (MOT-03).
 */
export const UnitToggle = ({ options, value, onChange, accessibilityLabel, disabled }: UnitToggleProps) => {
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const offset = useSharedValue(0);
  const half = width / 2;

  // Keep the thumb on the selected side, whichever way the value changed.
  useEffect(() => {
    if (half <= 0) return;
    const target = value * half;
    offset.value = reduceMotion ? target : withSpring(target, { mass: 0.7, damping: 22, stiffness: 320 });
  }, [value, half, reduceMotion, offset]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    // First measurement places the thumb without animating from the left edge.
    if (width === 0) offset.value = value * (w / 2);
    setWidth(w);
  };

  return (
    <View style={styles.track} onLayout={onLayout} accessibilityRole="tablist" accessibilityLabel={accessibilityLabel}>
      {width > 0 ? <Animated.View style={[styles.thumb, { width: half }, thumb]} /> : null}
      {options.map((label, i) => {
        const selected = value === i;
        return (
          <Pressable
            key={i}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled }}
            accessibilityLabel={label}
            disabled={disabled}
            hitSlop={SLOP}
            style={styles.segment}
            onPress={() => {
              if (!selected) onChange(i as 0 | 1);
            }}>
            <Text style={[styles.label, selected && styles.labelActive]} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    minHeight: HEIGHT,
    minWidth: 168,
    borderRadius: radius.chip,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  thumb: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.chip,
    backgroundColor: colors.surfaceElevated,
  },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  label: { color: colors.textSecondary, fontSize: 15, fontWeight: '500' },
  labelActive: { color: colors.textPrimary, fontWeight: '600' },
});
