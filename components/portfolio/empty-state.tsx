import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, controls, layout, radius, spacing, type } from '@/lib/theme';

export type EmptyStateProps = {
  icon: SFSymbol;
  materialIcon: AndroidSymbol;
  title: string;
  body: string;
  action?: { label: string; onPress: () => void };
};

/** §13 first-use empty state: what will appear here and how to start. */
export const EmptyState = ({ icon, materialIcon, title, body, action }: EmptyStateProps) => (
  <View style={styles.card}>
    <SymbolView
      name={{ ios: icon, android: materialIcon }}
      size={28}
      tintColor={colors.accent}
    />
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.body}>{body}</Text>
    {action ? (
      <Pressable
        accessibilityRole="button"
        onPress={action.onPress}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Text style={styles.buttonLabel}>{action.label}</Text>
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: layout.inset,
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: { ...type.headline, color: colors.textPrimary, textAlign: 'center', marginTop: spacing.xxs },
  body: { ...type.callout, color: colors.textSecondary, textAlign: 'center' },
  button: {
    marginTop: spacing.xs,
    minHeight: controls.minTouch,
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    backgroundColor: colors.selection,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  buttonLabel: { ...type.callout, color: colors.accent, fontWeight: '600' },
});
