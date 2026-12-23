import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { ChangeBadge } from '@/components/ui';
import { getAsset, type Asset } from '@/lib/market/assets';
import { useQuotes } from '@/lib/market/store';
import { colors, layout, radius, spacing, type } from '@/lib/theme';

const spoken = (p: number) => `${p < 0 ? 'eksi' : 'artı'} yüzde ${Math.abs(p).toFixed(2)}`;

type Mover = { asset: Asset; change: number };

/**
 * Today's breadth of the watchlist: how many are up and down, the average 1D
 * change and the strongest/weakest asset — from the same live feed as the rows.
 * Lives in its own component so only the card re-renders on every tick.
 */
export const WatchlistSummary = ({ ids }: { ids: string[] }) => {
  const quotes = useQuotes();

  const movers: Mover[] = [];
  for (const id of ids) {
    const asset = getAsset(id);
    const quote = quotes[id];
    if (asset && quote) movers.push({ asset, change: quote.changePercent });
  }
  if (movers.length === 0) return null;

  const up = movers.filter((m) => m.change >= 0).length;
  const down = movers.length - up;
  const average = movers.reduce((sum, m) => sum + m.change, 0) / movers.length;
  let best = movers[0];
  let worst = movers[0];
  for (const m of movers) {
    if (m.change > best.change) best = m;
    if (m.change < worst.change) worst = m;
  }
  const showExtremes = movers.length > 1;

  const label = [
    `Bugün ${up} varlık yükselişte, ${down} varlık düşüşte.`,
    `Ortalama değişim ${spoken(average)}.`,
    showExtremes
      ? `En güçlü ${best.asset.name}, ${spoken(best.change)}. En zayıf ${worst.asset.name}, ${spoken(worst.change)}.`
      : '',
  ].join(' ');

  return (
    <View accessible accessibilityRole="summary" accessibilityLabel={label} style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.eyebrow}>Bugün</Text>
        <View style={styles.average}>
          <Text style={styles.averageLabel}>Ortalama</Text>
          <ChangeBadge percent={average} variant="filled" size="sm" />
        </View>
      </View>

      <View style={styles.breadth}>
        <Count value={up} label="yükselişte" direction="up" />
        <Count value={down} label="düşüşte" direction="down" />
      </View>

      {/* Proportion of risers to fallers. Colour only — the counts above say it in words. */}
      <View style={styles.bar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {up > 0 ? <View style={[styles.segment, { flex: up, backgroundColor: colors.up }]} /> : null}
        {down > 0 ? <View style={[styles.segment, { flex: down, backgroundColor: colors.down }]} /> : null}
      </View>

      {showExtremes ? (
        <View style={styles.extremes}>
          <Extreme title="En güçlü" mover={best} />
          <Extreme title="En zayıf" mover={worst} />
        </View>
      ) : null}
    </View>
  );
};

const Count = ({ value, label, direction }: { value: number; label: string; direction: 'up' | 'down' }) => {
  const color = direction === 'up' ? colors.up : colors.down;
  return (
    <View style={styles.count}>
      <SymbolView
        name={
          direction === 'up'
            ? { ios: 'arrowtriangle.up.fill', android: 'arrow_drop_up' }
            : { ios: 'arrowtriangle.down.fill', android: 'arrow_drop_down' }
        }
        size={12}
        tintColor={color}
      />
      <Text style={styles.countValue}>{value}</Text>
      <Text style={styles.countLabel}>{label}</Text>
    </View>
  );
};

const Extreme = ({ title, mover }: { title: string; mover: Mover }) => (
  <View style={styles.extreme}>
    <Text style={styles.extremeTitle}>{title}</Text>
    <View style={styles.extremeRow}>
      <Text style={styles.extremeSymbol} numberOfLines={1}>
        {mover.asset.symbol}
      </Text>
      <ChangeBadge percent={mover.change} size="sm" />
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: layout.inset,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    padding: layout.cardPadding,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  eyebrow: { ...type.footnote, color: colors.textSecondary },
  average: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  averageLabel: { ...type.footnote, color: colors.textSecondary },
  breadth: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.xxs },
  count: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  countValue: {
    ...type.title,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  countLabel: { ...type.callout, color: colors.textSecondary },
  bar: { flexDirection: 'row', height: 6, gap: 3 },
  segment: { borderRadius: 3 },
  extremes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingTop: spacing.xxs,
  },
  extreme: { flexGrow: 1, flexBasis: 130, gap: 2 },
  extremeTitle: { ...type.footnote, color: colors.textSecondary },
  extremeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  extremeSymbol: { ...type.headline, color: colors.textPrimary, flexShrink: 1 },
});
