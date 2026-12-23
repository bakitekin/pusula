import { SegmentedControl } from '@expo/ui/community/segmented-control';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { OrderSide } from '@/lib/account';
import { colors, controls, layout, spacing, type } from '@/lib/theme';

export type TradeTopBarProps = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  closeDisabled?: boolean;
  /** Omit to hide the Al/Sat switch (result and not-found states). */
  side?: OrderSide;
  onSideChange?: (side: OrderSide) => void;
  sideDisabled?: boolean;
};

const SIDES: OrderSide[] = ['buy', 'sell'];

/**
 * Sheet header: title, a close button (a temporary task closes, it doesn't go
 * back — NAV-05) and the native Al/Sat segmented control.
 *
 * The universal `Picker` in @expo/ui 56 only offers `menu` and `wheel`, so the
 * switch uses @expo/ui's SegmentedControl, which is SwiftUI's `.segmented`
 * picker on iOS (Compose on Android) and wraps its own Host.
 */
export const TradeTopBar = ({
  title,
  subtitle,
  onClose,
  closeDisabled,
  side,
  onSideChange,
  sideDisabled,
}: TradeTopBarProps) => (
  <View style={styles.wrap} collapsable={false}>
    <View style={styles.row}>
      <View style={styles.side} />
      <View style={styles.titles}>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.side}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kapat"
          accessibilityState={{ disabled: !!closeDisabled }}
          disabled={closeDisabled}
          onPress={onClose}
          style={({ pressed }) => [styles.close, pressed && styles.pressed, closeDisabled && styles.dim]}>
          <View style={styles.closeDisc}>
            <SymbolView
              name={{ ios: 'xmark', android: 'close' }}
              size={14}
              weight="bold"
              tintColor={colors.textSecondary}
            />
          </View>
        </Pressable>
      </View>
    </View>
    {side && onSideChange ? (
      <SegmentedControl
        values={['Al', 'Sat']}
        selectedIndex={SIDES.indexOf(side)}
        enabled={!sideDisabled}
        appearance="dark"
        onChange={(e) => {
          const next = SIDES[e.nativeEvent.selectedSegmentIndex];
          if (next && next !== side) onSideChange(next);
        }}
        style={styles.segmented}
      />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: layout.inset, paddingTop: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  side: { width: controls.minTouch, alignItems: 'flex-end' },
  titles: { flex: 1, alignItems: 'center' },
  title: { ...type.headline, color: colors.textPrimary, textAlign: 'center' },
  subtitle: { ...type.footnote, color: colors.textSecondary, marginTop: 1 },
  close: {
    width: controls.minTouch,
    height: controls.minTouch,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  closeDisc: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  dim: { opacity: 0.4 },
  segmented: { alignSelf: 'stretch' },
});
