import { StyleSheet, Text, View } from 'react-native';

import { ASSET_CLASS_LABEL } from '@/lib/market/assets';
import { usd } from '@/lib/market/format';
import { classColors, colors, layout, radius, spacing, type } from '@/lib/theme';

import { AllocationDonut } from './allocation-donut';
import type { AllocationKey, Overview } from './valuation';

const LABELS: Record<AllocationKey, string> = { ...ASSET_CLASS_LABEL, cash: 'Nakit' };

const pct = (p: number) => `${p.toFixed(1)}%`;

export type AllocationCardProps = {
  allocation: Overview['allocation'];
  holdingCount: number;
};

/**
 * Where the money sits: Kripto / Emtia / Döviz / Nakit. The ring is a visual
 * aid; the legend spells out every label and percentage, and VoiceOver reads a
 * single sentence summary for the whole card.
 */
export const AllocationCard = ({ allocation, holdingCount }: AllocationCardProps) => {
  const rows = allocation.filter((a) => a.key === 'cash' || a.valueUsd > 0);
  const summary = `Varlık dağılımı: ${rows
    .map((r) => `${LABELS[r.key]} yüzde ${r.percent.toFixed(1)}`)
    .join(', ')}`;

  return (
    <View style={styles.card} accessible accessibilityLabel={summary}>
      <Text style={styles.title}>Dağılım</Text>
      <View style={styles.body}>
        <AllocationDonut
          segments={rows.map((r) => ({ key: r.key, percent: r.percent, color: classColors[r.key] }))}
          centerValue={String(holdingCount)}
          centerLabel="varlık"
        />
        <View style={styles.legend}>
          {rows.map((r) => (
            <View key={r.key} style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: classColors[r.key] }]} />
              <View style={styles.legendText}>
                <View style={styles.legendLine}>
                  <Text style={styles.legendLabel}>{LABELS[r.key]}</Text>
                  <Text style={styles.legendPercent}>{pct(r.percent)}</Text>
                </View>
                <Text style={styles.legendValue}>{usd(r.valueUsd)}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: layout.inset,
    padding: layout.cardPadding,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  title: { ...type.headline, color: colors.textPrimary },
  body: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.lg,
  },
  legend: { flex: 1, minWidth: 160, gap: spacing.sm },
  legendRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  legendText: { flex: 1 },
  legendLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: spacing.xs,
  },
  legendLabel: { ...type.callout, color: colors.textPrimary, fontWeight: '500' },
  legendPercent: {
    ...type.callout,
    color: colors.textPrimary,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  legendValue: {
    fontSize: 13,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
});
