import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, controls, radius, spacing } from '@/lib/theme';

export type ActionButtonProps = {
  label: string;
  onPress: () => void;
  /** `filled` is the one dominant action (LAY-05); `tinted` is secondary. */
  variant?: 'filled' | 'tinted';
  disabled?: boolean;
  /** Shows a spinner next to the label and blocks presses (INT-08). */
  loading?: boolean;
  accessibilityHint?: string;
};

/** 50 pt button with a verb label, pressed, disabled and processing states (§9). */
export const ActionButton = ({
  label,
  onPress,
  variant = 'filled',
  disabled = false,
  loading = false,
  accessibilityHint,
}: ActionButtonProps) => {
  const filled = variant === 'filled';
  const inactive = disabled || loading;
  const fg = filled ? colors.onAccent : colors.accent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        filled ? styles.filled : styles.tinted,
        disabled && !loading && styles.disabled,
        pressed && styles.pressed,
      ]}>
      <View style={styles.content}>
        {loading ? <ActivityIndicator color={fg} /> : null}
        <Text style={[styles.label, { color: disabled && !loading ? colors.textSecondary : fg }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: controls.primaryButtonHeight,
    borderRadius: radius.compact + 2,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { backgroundColor: colors.accent },
  tinted: { backgroundColor: colors.selection },
  disabled: { backgroundColor: colors.surfaceElevated },
  pressed: { opacity: 0.8 },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  label: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
});
