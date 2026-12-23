import { StyleSheet, Text, View } from 'react-native';

import { colors, layout, spacing, type } from '@/lib/theme';

/** Section title with an optional short note on the right. */
export const SectionHeader = ({ title, note }: { title: string; note?: string }) => (
  <View style={styles.row}>
    <Text style={styles.title} accessibilityRole="header">
      {title}
    </Text>
    {note ? <Text style={styles.note}>{note}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: spacing.xs,
    paddingHorizontal: layout.inset,
    paddingBottom: spacing.xxs,
  },
  title: { ...type.title, color: colors.textPrimary },
  note: { ...type.footnote, color: colors.textSecondary },
});
