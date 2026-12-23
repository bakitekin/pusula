import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import type { Asset } from '@/lib/market/assets';
import { colors, layout } from '@/lib/theme';

import { SINGLE_COLUMN_FONT_SCALE } from './layout';

/** "İstatistikler" as a two-column grid, then "Hakkında". */
export const AssetInfo = ({ asset }: { asset: Asset }) => {
  const { fontScale } = useWindowDimensions();
  const width = fontScale > SINGLE_COLUMN_FONT_SCALE ? '100%' : '50%';

  return (
    <View style={styles.wrap}>
      {asset.stats.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.heading} accessibilityRole="header">
            İstatistikler
          </Text>
          <View style={styles.grid}>
            {asset.stats.map((stat) => (
              <View
                key={stat.label}
                style={[styles.stat, { width }]}
                accessible
                accessibilityLabel={`${stat.label}: ${stat.value}`}>
                <Text style={styles.statLabel}>{stat.label}</Text>
                <Text style={styles.statValue}>{stat.value}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.heading} accessibilityRole="header">
          Hakkında
        </Text>
        <Text style={styles.about}>{asset.about}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: layout.inset, gap: layout.sectionGap },
  section: { gap: 14 },
  heading: { color: colors.textPrimary, fontSize: 22, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 18 },
  stat: { paddingRight: 12, gap: 3 },
  statLabel: { color: colors.textSecondary, fontSize: 14 },
  statValue: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  about: { color: colors.textPrimary, fontSize: 16, lineHeight: 23 },
});
