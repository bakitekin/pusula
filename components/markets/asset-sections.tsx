import { StyleSheet, View } from 'react-native';

import { AssetRow } from '@/components/ui';
import { ASSET_CLASS_LABEL, assetsByClass } from '@/lib/market/assets';
import { classColors, spacing } from '@/lib/theme';

import { EmptyState } from './empty-state';
import { CLASS_ORDER, type MarketFilter } from './market-filter';
import { SectionHeader } from './section-header';

export type AssetSectionsProps = {
  filter: MarketFilter;
  /** Clears the category filter — the way out of an empty category. */
  onShowAll: () => void;
};

/**
 * The full list. "Tümü" groups it per class with counts; a category shows only
 * its own group. Every row subscribes to its own quote, so a tick re-renders
 * one row, not the list.
 */
export const AssetSections = ({ filter, onShowAll }: AssetSectionsProps) => {
  const classes = filter === 'all' ? CLASS_ORDER : [filter];
  const groups = classes
    .map((assetClass) => ({ assetClass, assets: assetsByClass(assetClass) }))
    .filter((group) => group.assets.length > 0);

  if (groups.length === 0) {
    const scoped = filter !== 'all';
    return (
      <EmptyState
        symbol={{ ios: 'tray', android: 'inbox' }}
        title="Gösterilecek varlık yok"
        message={
          scoped
            ? `${ASSET_CLASS_LABEL[filter]} kategorisinde şu an listelenen varlık bulunmuyor.`
            : 'Demo kataloğunda şu an listelenen varlık bulunmuyor.'
        }
        actionLabel={scoped ? 'Tümünü göster' : undefined}
        onAction={scoped ? onShowAll : undefined}
      />
    );
  }

  return (
    <View style={styles.groups}>
      {groups.map(({ assetClass, assets }) => (
        <View key={assetClass}>
          <SectionHeader
            title={ASSET_CLASS_LABEL[assetClass]}
            trailing={`${assets.length} varlık`}
            dotColor={classColors[assetClass]}
          />
          {assets.map((asset) => (
            // The group already names the class, so the subtitle is just the symbol.
            <AssetRow key={asset.id} asset={asset} subtitle={asset.symbol} />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  groups: { gap: spacing.lg },
});
