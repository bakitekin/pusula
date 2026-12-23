import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Fragment } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AssetRow } from '@/components/ui';
import { ASSET_CLASS_LABEL, assetsByClass, getAsset, type Asset, type AssetClass } from '@/lib/market/assets';
import { useQuotes } from '@/lib/market/store';
import { classColors, colors, layout, spacing, type } from '@/lib/theme';

import { RowSeparator, SectionHeader } from './list-parts';
import { clearRecentSearches, useRecentSearches } from './recent-searches';
import { CLASS_ORDER } from './search-match';

const POPULAR = ['btc', 'eth', 'xau', 'gram-altin', 'usdtry']
  .map(getAsset)
  .filter((a): a is Asset => a != null);

const CLASS_ICON: Record<AssetClass, SymbolViewProps['name']> = {
  crypto: { ios: 'bitcoinsign', android: 'currency_bitcoin' },
  commodity: { ios: 'scalemass.fill', android: 'balance' },
  forex: { ios: 'arrow.left.arrow.right', android: 'currency_exchange' },
};

export type SearchSuggestionsProps = {
  /** Runs a search for a term (recent searches). */
  onPickTerm: (term: string) => void;
  /** Narrows the screen to one class (category rows). */
  onPickClass: (assetClass: AssetClass) => void;
};

/** What the search tab shows before anything is typed. */
export const SearchSuggestions = ({ onPickTerm, onPickClass }: SearchSuggestionsProps) => (
  <>
    <RecentSearches onPickTerm={onPickTerm} />
    <SectionHeader title="Popüler" />
    {POPULAR.map((asset, i) => (
      <Fragment key={asset.id}>
        {i > 0 ? <RowSeparator /> : null}
        <AssetRow asset={asset} />
      </Fragment>
    ))}
    <Categories onPickClass={onPickClass} />
  </>
);

const RecentSearches = ({ onPickTerm }: { onPickTerm: (term: string) => void }) => {
  const recent = useRecentSearches();
  if (recent.length === 0) return null;

  return (
    <>
      <SectionHeader
        title="Son aramalar"
        action={{ label: 'Temizle', onPress: clearRecentSearches, hint: 'Son aramaları siler' }}
      />
      {recent.map((term) => (
        <Pressable
          key={term}
          accessibilityRole="button"
          accessibilityLabel={`Son arama: ${term}`}
          accessibilityHint="Bu aramayı yeniden yapar"
          onPress={() => onPickTerm(term)}
          style={({ pressed }) => [styles.recent, pressed && styles.pressed]}>
          <SymbolView
            name={{ ios: 'clock.arrow.circlepath', android: 'history' }}
            size={18}
            tintColor={colors.textSecondary}
          />
          <Text style={styles.recentText} numberOfLines={2}>
            {term}
          </Text>
          <SymbolView
            name={{ ios: 'arrow.up.left', android: 'north_west' }}
            size={14}
            tintColor={colors.textSecondary}
          />
        </Pressable>
      ))}
    </>
  );
};

/** Category rows with live breadth ("3 yükselişte"). Only this part re-renders per tick. */
const Categories = ({ onPickClass }: { onPickClass: (assetClass: AssetClass) => void }) => {
  const quotes = useQuotes();

  return (
    <>
      <SectionHeader title="Kategoriler" />
      {CLASS_ORDER.map((assetClass, i) => {
        const assets = assetsByClass(assetClass);
        const up = assets.filter((a) => (quotes[a.id]?.changePercent ?? 0) >= 0).length;
        const down = assets.length - up;
        const label = ASSET_CLASS_LABEL[assetClass];
        const detail = `${assets.length} varlık · bugün ${up} yükselişte, ${down} düşüşte`;

        return (
          <Fragment key={assetClass}>
            {i > 0 ? <RowSeparator /> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${label}, ${detail}`}
              accessibilityHint="Yalnızca bu kategorideki varlıkları gösterir"
              onPress={() => onPickClass(assetClass)}
              style={({ pressed }) => [styles.category, pressed && styles.pressed]}>
              <View style={[styles.disc, { backgroundColor: classColors[assetClass] }]}>
                <SymbolView
                  name={CLASS_ICON[assetClass]}
                  size={19}
                  tintColor={colors.onAccent}
                  weight="semibold"
                />
              </View>
              <View style={styles.categoryBody}>
                <Text style={styles.categoryTitle}>{label}</Text>
                <Text style={styles.categoryDetail}>{detail}</Text>
              </View>
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right' }}
                size={14}
                tintColor={colors.textSecondary}
                weight="semibold"
              />
            </Pressable>
          </Fragment>
        );
      })}
    </>
  );
};

const styles = StyleSheet.create({
  pressed: { backgroundColor: colors.surface },
  recent: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: layout.inset,
    paddingVertical: spacing.xs,
  },
  recentText: { ...type.body, flex: 1, color: colors.textPrimary },
  category: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: layout.inset,
    paddingVertical: spacing.sm,
  },
  disc: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryBody: { flex: 1, minWidth: 0, gap: 2 },
  categoryTitle: { ...type.headline, color: colors.textPrimary },
  categoryDetail: { fontSize: 14, color: colors.textSecondary },
});
