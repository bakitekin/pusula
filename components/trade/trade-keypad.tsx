import { SymbolView } from 'expo-symbols';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { colors, controls } from '@/lib/theme';

export type PadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'backspace';

const ROWS: PadKey[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'backspace'],
];

const PRESS_IN = { mass: 0.5, damping: 18, stiffness: 520 } as const;
const PRESS_OUT = { mass: 0.5, damping: 15, stiffness: 360 } as const;

const labelFor = (key: PadKey) =>
  key === 'backspace' ? 'Sil' : key === '.' ? 'Ondalık nokta' : key;

type KeyProps = {
  id: PadKey;
  height: number;
  disabled: boolean;
  onPress: (id: PadKey) => void;
  onLongPress?: (id: PadKey) => void;
};

const Key = memo(({ id, height, disabled, onPress, onLongPress }: KeyProps) => {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      accessibilityRole="keyboardkey"
      accessibilityLabel={labelFor(id)}
      accessibilityHint={id === 'backspace' ? 'Basılı tutarak tümünü sil' : undefined}
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={[styles.key, { height }]}
      onPressIn={() => {
        if (!reduceMotion) scale.value = withSpring(0.84, PRESS_IN);
      }}
      onPressOut={() => {
        if (!reduceMotion) scale.value = withSpring(1, PRESS_OUT);
      }}
      onPress={() => onPress(id)}
      onLongPress={onLongPress ? () => onLongPress(id) : undefined}>
      <Animated.View style={[styles.face, animated, disabled && styles.disabled]}>
        {id === 'backspace' ? (
          <SymbolView
            name={{ ios: 'delete.left', android: 'backspace' }}
            size={24}
            tintColor={colors.textPrimary}
          />
        ) : (
          <Text style={styles.label} maxFontSizeMultiplier={1.4}>
            {id}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
});
Key.displayName = 'Key';

export type TradeKeypadProps = {
  onKey: (id: PadKey) => void;
  /** Long-press on backspace clears the field (an accelerator; tapping still works). */
  onClear?: () => void;
  disabled?: boolean;
  /** Whole-unit entry (FX units): the decimal key shows and announces as disabled. */
  decimalDisabled?: boolean;
  /** Row height; never below the 44 pt touch minimum. */
  keyHeight?: number;
};

/**
 * Numeric keypad for the trade sheet. Keys are full-width thirds and at least
 * 44 pt tall, with spoken labels ("Sil", "Ondalık nokta"). No haptic per key —
 * haptics are kept for outcomes (INT-06).
 */
export const TradeKeypad = ({
  onKey,
  onClear,
  disabled = false,
  decimalDisabled = false,
  keyHeight = 56,
}: TradeKeypadProps) => {
  const height = Math.max(keyHeight, controls.minTouch);
  return (
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row.join('')} style={styles.row}>
          {row.map((id) => (
            <Key
              key={id}
              id={id}
              height={height}
              disabled={disabled || (id === '.' && decimalDisabled)}
              onPress={onKey}
              onLongPress={id === 'backspace' && onClear ? () => onClear() : undefined}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  pad: { width: '100%' },
  row: { flexDirection: 'row' },
  key: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  face: {
    minWidth: 64,
    minHeight: controls.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  label: { color: colors.textPrimary, fontSize: 28, fontWeight: '400', fontVariant: ['tabular-nums'] },
});
