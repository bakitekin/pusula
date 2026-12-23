import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, controls, layout, spacing, type } from '@/lib/theme';

/** Where the text of an `AssetRow` starts: inset + 40 pt mark + 12 pt gap. */
const ROW_TEXT_INSET = layout.inset + 40 + 12;

export type SectionHeaderProps = {
  title: string;
  /** Short secondary fact next to the title: "4 sonuç". */
  detail?: string;
  /** Optional text action on the trailing edge ("Temizle"). */
  action?: { label: string; onPress: () => void; hint?: string };
};

/** A section title for lists of assets. Wraps under large Dynamic Type (TYPE-02). */
export const SectionHeader = ({ title, detail, action }: SectionHeaderProps) => (
  <View style={styles.header}>
    <View style={styles.titleWrap}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </View>
    {action ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action.label}
        accessibilityHint={action.hint}
        onPress={action.onPress}
        hitSlop={8}
        style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
        <Text style={styles.actionText}>{action.label}</Text>
      </Pressable>
    ) : null}
  </View>
);

/** Hairline between asset rows, aligned with the row text. Decorative. */
export const RowSeparator = ({ inset = ROW_TEXT_INSET }: { inset?: number }) => (
  <View
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    style={[styles.separator, { marginLeft: inset }]}
  />
);

/** A short explanatory line under a header or at the end of a list. */
export const Footnote = ({ children }: { children: string }) => (
  <Text style={styles.footnote}>{children}</Text>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingHorizontal: layout.inset,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  titleWrap: {
    flex: 1,
    minWidth: 160,
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    columnGap: spacing.xs,
  },
  title: { ...type.title, color: colors.textPrimary },
  detail: { ...type.callout, color: colors.textSecondary },
  action: {
    minHeight: controls.minTouch,
    justifyContent: 'center',
    paddingHorizontal: spacing.xxs,
  },
  actionText: { ...type.callout, fontWeight: '600', color: colors.accent },
  pressed: { opacity: 0.6 },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
  },
  footnote: {
    ...type.footnote,
    fontWeight: '400',
    lineHeight: 18,
    color: colors.textSecondary,
    paddingHorizontal: layout.inset,
    paddingTop: spacing.sm,
  },
});
