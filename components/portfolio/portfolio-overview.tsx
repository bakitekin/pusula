import { StyleSheet, Text, View } from 'react-native';

import { DemoNotice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { usd } from '@/lib/market/format';
import { useQuotes } from '@/lib/market/store';
import { colors, layout, spacing, type } from '@/lib/theme';

import { AllocationCard } from './allocation-card';
import { describeChange, SignedChange } from './signed-change';
import { overview } from './valuation';

/**
 * Total value, today's change and the allocation card. This is the only part
 * of the Portföy screen that listens to every tick (`useQuotes`); the holding
 * rows subscribe to their own asset, and the order list only to the account.
 */
export const PortfolioOverview = () => {
  const { holdings, cashUsd } = useAccount();
  const quotes = useQuotes();
  const o = overview(holdings, cashUsd, quotes);

  const total = usd(o.totalUsd);

  return (
    <View style={styles.wrap}>
      <View
        style={styles.hero}
        accessible
        accessibilityLabel={`Toplam değer ${total}. Bugün ${describeChange(o.todayUsd, o.todayPercent)}.`}>
        <Text style={styles.caption}>Toplam değer</Text>
        <Text style={styles.total} maxFontSizeMultiplier={1.6}>
          {total}
        </Text>
        <SignedChange valueUsd={o.todayUsd} percent={o.todayPercent} suffix="bugün" />
      </View>
      <DemoNotice />
      <AllocationCard allocation={o.allocation} holdingCount={holdings.length} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, paddingTop: spacing.xs },
  hero: { paddingHorizontal: layout.inset, gap: spacing.xxs },
  caption: { ...type.footnote, color: colors.textSecondary },
  total: {
    ...type.metric,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.5,
  },
});
