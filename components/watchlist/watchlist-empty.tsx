import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '@/components/search/action-button';
import { RowSeparator, SectionHeader } from '@/components/search/list-parts';
import { AssetMark } from '@/components/ui';
import { isWatched, toggleWatch } from '@/lib/account';
import { ASSET_CLASS_LABEL, getAsset, type Asset } from '@/lib/market/assets';
import { colors, layout, spacing, type } from '@/lib/theme';

/** One of each class, so the first add can be done without leaving the tab. */
const QUICK_ADD = ['btc', 'xau', 'gram-altin', 'eurusd', 'usdtry']
  .map(getAsset)
  .filter((a): a is Asset => a != null);

const add = (id: string) => {
  // A double tap must not toggle it straight back out (INT-08).
  if (isWatched(id)) return;
  toggleWatch(id);
  Haptics.selectionAsync();
};

/**
 * §13 first-use empty state: what this tab is for, one dominant way to start
 * (Piyasalar), the long-press shortcut, and a few one-tap additions.
 */
export const WatchlistEmpty = () => (
  <View>
    <View style={styles.hero}>
      <View style={styles.badge} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <SymbolView name={{ ios: 'star.fill', android: 'star' }} size={28} tintColor={colors.accent} />
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        İzleme listen boş
      </Text>
      <Text style={styles.body}>
        Takip etmek istediğin kripto, emtia ve döviz çiftlerini buraya ekle; canlı fiyatlarını ve
        günlük değişimlerini tek listede gör.
      </Text>
      <View style={styles.cta}>
        <ActionButton
          label="Piyasalara göz at"
          icon={{ ios: 'chart.line.uptrend.xyaxis', android: 'show_chart' }}
          accessibilityHint="Piyasalar sekmesine geçer"
          // Tabs are groups of the shared stack; `/(index)` is the Piyasalar root.
          onPress={() => router.navigate('/(index)')}
        />
      </View>
      <View style={styles.tip}>
        <SymbolView
          name={{ ios: 'hand.tap', android: 'touch_app' }}
          size={16}
          tintColor={colors.textSecondary}
        />
        <Text style={styles.tipText}>
          İpucu: Herhangi bir varlığa uzun basıp “İzleme listesine ekle”yi seçebilirsin.
        </Text>
      </View>
    </View>

    <SectionHeader title="Hızlı ekle" />
    {QUICK_ADD.map((asset, i) => (
      <Fragment key={asset.id}>
        {i > 0 ? <RowSeparator /> : null}
        <View style={styles.row}>
          <AssetMark asset={asset} size={40} />
          <View style={styles.rowBody}>
            <Text style={styles.rowName} numberOfLines={2}>
              {asset.name}
            </Text>
            <Text style={styles.rowSubtitle} numberOfLines={1}>
              {`${asset.symbol} · ${ASSET_CLASS_LABEL[asset.assetClass]}`}
            </Text>
          </View>
          <ActionButton
            label="Ekle"
            variant="tonal"
            compact
            icon={{ ios: 'plus', android: 'add' }}
            accessibilityLabel={`İzleme listesine ekle: ${asset.name}`}
            onPress={() => add(asset.id)}
          />
        </View>
      </Fragment>
    ))}
  </View>
);

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingHorizontal: layout.inset + spacing.xs,
    paddingTop: spacing.xl,
    gap: spacing.sm,
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.selection,
    marginBottom: spacing.xs,
  },
  title: { ...type.title, color: colors.textPrimary, textAlign: 'center' },
  body: { ...type.callout, lineHeight: 21, color: colors.textSecondary, textAlign: 'center' },
  cta: { alignSelf: 'stretch', marginTop: spacing.sm },
  tip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  tipText: { ...type.footnote, fontWeight: '400', lineHeight: 18, color: colors.textSecondary, flexShrink: 1 },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: layout.inset,
    paddingVertical: spacing.xs,
  },
  rowBody: { flex: 1, minWidth: 0 },
  rowName: { ...type.headline, color: colors.textPrimary },
  rowSubtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
});
