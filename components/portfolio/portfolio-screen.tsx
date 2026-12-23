import { ScrollView, StyleSheet, View } from 'react-native';

import { colors, layout, spacing } from '@/lib/theme';

import { HoldingsSection } from './holdings-section';
import { PortfolioOverview } from './portfolio-overview';
import { RecentOrders } from './recent-orders';

/**
 * Portföy tab: total value and today's change, allocation by class, every
 * holding with its unrealized gain, and the demo order history.
 *
 * The screen itself subscribes to nothing; each section listens to the slice
 * it shows, so a price tick re-renders the overview and the one row that moved
 * rather than the whole list. Large title and the floating tab bar are cleared
 * by `contentInsetAdjustmentBehavior` (LAY-01).
 */
export const PortfolioScreen = () => (
  <ScrollView
    contentInsetAdjustmentBehavior="automatic"
    style={styles.scroll}
    contentContainerStyle={styles.content}>
    <PortfolioOverview />
    <View style={styles.gap} />
    <HoldingsSection />
    <View style={styles.gap} />
    <RecentOrders />
  </ScrollView>
);

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl },
  gap: { height: layout.sectionGap },
});
