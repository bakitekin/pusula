import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, controls } from '@/lib/theme';

export type IconButtonProps = {
  icon: SymbolViewProps['name'];
  /** Spoken name — required, the button has no visible text. */
  label: string;
  hint?: string;
  onPress: () => void;
  disabled?: boolean;
  tint?: string;
  /** Draws a soft disc behind the glyph so it reads as a button. */
  filled?: boolean;
  size?: number;
};

/** A 44×44 pt icon-only button (§9). */
export const IconButton = ({
  icon,
  label,
  hint,
  onPress,
  disabled = false,
  tint = colors.textPrimary,
  filled = false,
  size = 18,
}: IconButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityHint={hint}
    accessibilityState={{ disabled }}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [styles.hit, pressed && styles.pressed]}>
    <View style={filled ? [styles.disc, disabled && styles.discDisabled] : undefined}>
      <SymbolView
        name={icon}
        size={size}
        weight="semibold"
        tintColor={disabled ? colors.textTertiary : tint}
      />
    </View>
  </Pressable>
);

const DISC = 34;

const styles = StyleSheet.create({
  hit: {
    width: controls.minTouch,
    height: controls.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.55 },
  disc: {
    width: DISC,
    height: DISC,
    borderRadius: DISC / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  discDisabled: { backgroundColor: colors.surface },
});
