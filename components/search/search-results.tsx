import { SymbolView } from 'expo-symbols';
import { Fragment } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AssetRow } from '@/components/ui';
import { ASSET_CLASS_LABEL, assetsByClass, type Asset, type AssetClass } from '@/lib/market/assets';
import { colors, layout, radius, spacing, type } from '@/lib/theme';

import { ActionButton } from './action-button';
import { RowSeparator, SectionHeader } from './list-parts';
import type { SearchFilter, SearchOutcome } from './search-match';

const TRY_TERMS = ['altın', 'dolar', 'bitcoin', 'emtia'];

const AssetList = ({ assets }: { assets: Asset[] }) =>
  assets.map((asset, i) => (
    <Fragment key={asset.id}>
      {i > 0 ? <RowSeparator /> : null}
      <AssetRow asset={asset} />
    </Fragment>
  ));

export type SearchResultsProps = {
  query: string;
  filter: SearchFilter;
  outcome: SearchOutcome;
  onClearQuery: () => void;
  onClearFilter: () => void;
  onPickTerm: (term: string) => void;
};

/** Matches grouped by class, or a no-results state that says why. */
export const SearchResults = (props: SearchResultsProps) => {
  const { query, filter, outcome, onClearFilter } = props;
  if (outcome.count === 0) return <NoResults {...props} />;

  const term = `“${query.trim()}”`;
  const scope = filter === 'all' ? '' : `${ASSET_CLASS_LABEL[filter]} içinde `;

  return (
    <>
      <Text accessibilityLiveRegion="polite" style={styles.summary}>
        {`${scope}${term} için ${outcome.count} sonuç`}
      </Text>
      {outcome.groups.map((group) => (
        <Fragment key={group.assetClass}>
          <SectionHeader title={group.label} detail={`${group.assets.length} sonuç`} />
          <AssetList assets={group.assets} />
        </Fragment>
      ))}
      {filter !== 'all' && outcome.outside > 0 ? (
        <View style={styles.outside}>
          <Text style={styles.outsideText}>
            {`Diğer kategorilerde ${outcome.outside} sonuç daha var.`}
          </Text>
          <ActionButton
            label="Tüm kategorilerde ara"
            variant="tonal"
            compact
            onPress={onClearFilter}
            accessibilityHint="Kategori filtresini kaldırır, arama metni kalır"
          />
        </View>
      ) : null}
    </>
  );
};

/**
 * §13 "Sonuç yok": names what was searched and whether the class filter is the
 * reason, and offers separate ways out — clearing the search keeps the filter.
 */
const NoResults = ({ query, filter, outcome, onClearQuery, onClearFilter, onPickTerm }: SearchResultsProps) => {
  const term = `“${query.trim()}”`;
  const filtered = filter !== 'all';
  const hiddenByFilter = filtered && outcome.outside > 0;
  const label = filtered ? ASSET_CLASS_LABEL[filter] : '';

  const body = hiddenByFilter
    ? `${label} kategorisinde eşleşme yok, ama diğer kategorilerde ${outcome.outside} sonuç var.`
    : 'Varlığın adını (Altın), sembolünü (EUR/USD) ya da kategorisini (Döviz) yazmayı dene.';

  return (
    <View style={styles.empty} accessibilityLiveRegion="polite">
      <View style={styles.emptyIcon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <SymbolView
          name={{ ios: 'magnifyingglass', android: 'search_off' }}
          size={26}
          tintColor={colors.textSecondary}
        />
      </View>
      <Text accessibilityRole="header" style={styles.emptyTitle}>
        {`${term} için sonuç yok`}
      </Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {filtered && !hiddenByFilter ? (
        <Text style={styles.emptyBody}>{`${label} filtresi açık; aramayı temizlesen de filtre kalır.`}</Text>
      ) : null}

      <View style={styles.emptyActions}>
        {hiddenByFilter ? (
          <ActionButton
            label="Tüm kategorilerde ara"
            onPress={onClearFilter}
            accessibilityHint="Kategori filtresini kaldırır, arama metni kalır"
          />
        ) : null}
        <ActionButton
          label="Aramayı temizle"
          variant={hiddenByFilter ? 'tonal' : 'primary'}
          onPress={onClearQuery}
          accessibilityHint={filtered ? 'Arama metnini siler, kategori filtresi kalır' : 'Arama metnini siler'}
        />
      </View>

      {!filtered ? (
        <View style={styles.tryWrap}>
          <Text style={styles.tryLabel}>Şunları dene</Text>
          <View style={styles.tryRow}>
            {TRY_TERMS.map((t) => (
              <Pressable
                key={t}
                accessibilityRole="button"
                accessibilityLabel={`Ara: ${t}`}
                onPress={() => onPickTerm(t)}
                hitSlop={4}
                style={({ pressed }) => [styles.tryChip, pressed && styles.pressed]}>
                <Text style={styles.tryText}>{t}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
};

/** A class picked with an empty query: every asset of that class. */
export const ClassBrowse = ({ assetClass }: { assetClass: AssetClass }) => {
  const assets = assetsByClass(assetClass);
  return (
    <>
      <SectionHeader title={ASSET_CLASS_LABEL[assetClass]} detail={`${assets.length} varlık`} />
      <AssetList assets={assets} />
    </>
  );
};

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  summary: {
    ...type.callout,
    color: colors.textSecondary,
    paddingHorizontal: layout.inset,
    paddingTop: spacing.md,
  },
  outside: {
    marginHorizontal: layout.inset,
    marginTop: spacing.lg,
    padding: layout.cardPadding,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  outsideText: { ...type.callout, color: colors.textPrimary },
  empty: {
    alignItems: 'center',
    paddingHorizontal: layout.inset + spacing.xs,
    paddingTop: spacing.xl,
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    marginBottom: spacing.xs,
  },
  emptyTitle: { ...type.title, color: colors.textPrimary, textAlign: 'center' },
  emptyBody: { ...type.callout, lineHeight: 21, color: colors.textSecondary, textAlign: 'center' },
  emptyActions: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.sm },
  tryWrap: { alignSelf: 'stretch', marginTop: spacing.lg, gap: spacing.xs },
  tryLabel: { ...type.footnote, color: colors.textSecondary, textAlign: 'center' },
  tryRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xs },
  tryChip: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    backgroundColor: colors.surfaceElevated,
  },
  tryText: { ...type.callout, color: colors.textPrimary },
});
