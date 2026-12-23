import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, layout, spacing, type } from '@/lib/theme';

export type SectionHeaderProps = {
  title: string;
  /** Short secondary text after the title, e.g. "4 varlık". */
  trailing?: string;
  /** A line under the title that explains scope or ordering. */
  detail?: string;
  /** Category colour dot before the title. Decorative: the title names the group. */
  dotColor?: string;
  /** A control aligned to the end of the title row (wraps under it at large text sizes). */
  accessory?: ReactNode;
};

/** The one section header style on the Piyasalar screen. */
export const SectionHeader = ({ title, trailing, detail, dotColor, accessory }: SectionHeaderProps) => (
  <View style={styles.wrap}>
    <View style={styles.titleRow}>
      <View style={styles.titleGroup}>
        {dotColor ? (
          <View
            accessible={false}
            importantForAccessibility="no"
            style={[styles.dot, { backgroundColor: dotColor }]}
          />
        ) : null}
        <Text
          accessibilityRole="header"
          accessibilityLabel={trailing ? `${title}, ${trailing}` : title}
          style={styles.title}>
          {title}
        </Text>
        {trailing ? (
          <Text accessible={false} importantForAccessibility="no" style={styles.trailing}>
            {trailing}
          </Text>
        ) : null}
      </View>
      {accessory}
    </View>
    {detail ? <Text style={styles.detail}>{detail}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: layout.inset, marginBottom: spacing.xs, gap: spacing.xxs },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.sm,
    rowGap: spacing.xs,
  },
  titleGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexShrink: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  title: { ...type.title, color: colors.textPrimary, flexShrink: 1 },
  trailing: { ...type.callout, color: colors.textSecondary, fontVariant: ['tabular-nums'] },
  detail: { ...type.footnote, fontWeight: '400', color: colors.textSecondary },
});
