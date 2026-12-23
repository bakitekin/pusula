import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, controls, layout, radius, spacing, type } from '@/lib/theme';

export type EmptyStateProps = {
  symbol: SymbolViewProps['name'];
  title: string;
  message: string;
  /** Verb-first label for the way out, e.g. "Düşenleri göster". */
  actionLabel?: string;
  onAction?: () => void;
};

/**
 * "Nothing here" with the reason and a way to change it (§13 "Sonuç yok").
 * Lives in the flow of the list rather than replacing the screen.
 */
export const EmptyState = ({ symbol, title, message, actionLabel, onAction }: EmptyStateProps) => (
  <View style={styles.wrap}>
    <View accessible style={styles.texts}>
      <SymbolView name={symbol} size={24} tintColor={colors.textSecondary} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
    {actionLabel && onAction ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        onPress={onAction}
        style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}>
        <Text style={styles.actionLabel}>{actionLabel}</Text>
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: layout.inset,
    paddingVertical: spacing.lg,
    paddingHorizontal: layout.cardPadding,
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
  },
  texts: { alignItems: 'center', gap: spacing.xs },
  title: { ...type.headline, color: colors.textPrimary, textAlign: 'center' },
  message: { ...type.callout, color: colors.textSecondary, textAlign: 'center' },
  action: {
    minHeight: controls.minTouch,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    borderRadius: radius.chip,
    backgroundColor: colors.selection,
  },
  actionPressed: { opacity: 0.7 },
  actionLabel: { ...type.callout, fontWeight: '600', color: colors.accent },
});
