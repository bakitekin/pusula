import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, controls, radius, spacing } from '@/lib/theme';

export type ActionButtonProps = {
  /** A verb: "Piyasalara göz at", "Aramayı temizle", "Geri al". */
  label: string;
  onPress: () => void;
  /** `primary` is the one dominant action of a screen (LAY-05); `tonal` sits beside it. */
  variant?: 'primary' | 'tonal';
  /** 36 pt visual with a 44 pt hit area, for actions inside rows. */
  compact?: boolean;
  icon?: SymbolViewProps['name'];
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

/** Capsule button used by the watchlist and search screens. */
export const ActionButton = ({
  label,
  onPress,
  variant = 'primary',
  compact = false,
  icon,
  accessibilityLabel,
  accessibilityHint,
}: ActionButtonProps) => {
  const tint = variant === 'primary' ? colors.onAccent : colors.accent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      hitSlop={compact ? (controls.minTouch - COMPACT_HEIGHT) / 2 : undefined}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.regular,
        variant === 'primary' ? styles.primary : styles.tonal,
        pressed && styles.pressed,
      ]}>
      {icon ? <SymbolView name={icon} size={compact ? 14 : 17} tintColor={tint} weight="semibold" /> : null}
      <Text style={[styles.label, compact && styles.labelCompact, { color: tint }]}>{label}</Text>
    </Pressable>
  );
};

const COMPACT_HEIGHT = 36;

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.chip,
  },
  regular: {
    minHeight: controls.primaryButtonHeight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  compact: {
    minHeight: COMPACT_HEIGHT,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs - 2,
  },
  primary: { backgroundColor: colors.accent },
  tonal: { backgroundColor: colors.selection },
  pressed: { opacity: 0.72 },
  label: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  labelCompact: { fontSize: 15 },
});
