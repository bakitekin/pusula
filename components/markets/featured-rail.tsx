import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { getAsset, type Asset } from '@/lib/market/assets';
import { layout, spacing } from '@/lib/theme';

import { FeaturedCard } from './featured-card';
import { SectionHeader } from './section-header';

/** One headline market per class, plus the gram gold price Turkish users follow. */
const FEATURED_IDS = ['btc', 'xau', 'eurusd', 'gram-altin'] as const;

const FEATURED: Asset[] = FEATURED_IDS.map((id) => getAsset(id)).filter(
  (a): a is Asset => a != null,
);

const BASE_CARD_WIDTH = 184;
const GAP = spacing.sm;

/**
 * "Öne çıkanlar": a horizontal, snapping rail of featured markets. It is a
 * fixed showcase, so the category control below does not filter it.
 */
export const FeaturedRail = () => {
  const { fontScale } = useWindowDimensions();
  // Cards widen with Dynamic Type so the price keeps its line (TYPE-02).
  const width = Math.round(BASE_CARD_WIDTH * Math.min(Math.max(fontScale, 1), 1.6));

  if (FEATURED.length === 0) return null;

  return (
    <View>
      <SectionHeader title="Öne çıkanlar" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={width + GAP}
        snapToAlignment="start"
        contentContainerStyle={styles.content}>
        {FEATURED.map((asset) => (
          <FeaturedCard key={asset.id} asset={asset} width={width} />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: layout.inset, gap: GAP },
});
