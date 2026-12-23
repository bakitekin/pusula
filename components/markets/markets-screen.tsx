import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { DemoNotice } from '@/components/ui';
import { colors, layout, spacing } from '@/lib/theme';

import { AssetSections } from './asset-sections';
import { FeaturedRail } from './featured-rail';
import { FILTER_OPTIONS, type MarketFilter } from './market-filter';
import { MoversSection } from './movers-section';
import { SegmentedPicker } from './segmented-picker';

/**
 * Piyasalar — the home tab. Answers "what is the market doing?" at a glance:
 * a featured rail, then a category control that scopes the movers ranking and
 * the full list below it. The rail is a fixed showcase and is not filtered.
 *
 * The screen holds only the filter; live prices are read by each card and row,
 * so a feed tick never re-renders the whole page. The tab stays mounted, so the
 * filter and scroll position survive tab switches (NAV-03).
 */
export const MarketsScreen = () => {
  const [filter, setFilter] = useState<MarketFilter>('all');

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={styles.screen}
      contentContainerStyle={styles.content}>
      <DemoNotice />

      <View style={styles.rail}>
        <FeaturedRail />
      </View>

      {/* Scopes everything below it; "Tümü" is the visible way to clear it (NAV-07). */}
      <View style={styles.filter}>
        <SegmentedPicker
          label="Kategori"
          options={FILTER_OPTIONS}
          value={filter}
          onChange={setFilter}
        />
      </View>

      <View style={styles.movers}>
        <MoversSection filter={filter} />
      </View>

      <View style={styles.list}>
        <AssetSections filter={filter} onShowAll={() => setFilter('all')} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingTop: spacing.xs, paddingBottom: spacing.xl },
  rail: { marginTop: spacing.md },
  filter: { marginTop: layout.sectionGap, paddingHorizontal: layout.inset },
  movers: { marginTop: spacing.lg },
  list: { marginTop: layout.sectionGap },
});
