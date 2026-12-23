import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAccount } from '@/lib/account';
import { colors, layout, spacing } from '@/lib/theme';

import { EmptyState } from './empty-state';
import { CashRow, HoldingRow } from './holding-row';
import { SectionHeader } from './section-header';

/** "Varlıklarım": every holding plus the demo cash line. */
export const HoldingsSection = () => {
  const { holdings, cashUsd } = useAccount();
  const count = holdings.length;

  return (
    <View style={styles.section}>
      <SectionHeader title="Varlıklarım" note={count > 0 ? `${count} varlık` : undefined} />
      {count === 0 ? (
        <View style={styles.empty}>
          <EmptyState
            icon="chart.pie"
            materialIcon="pie_chart"
            title="Henüz bir varlığın yok"
            body="Piyasalardan bir varlık seçip demo bakiyenle alış yapabilirsin. Gerçek para kullanılmaz."
            action={{ label: 'Piyasalara göz at', onPress: () => router.navigate('/(index)') }}
          />
        </View>
      ) : (
        holdings.map((h, i) => (
          <View key={h.assetId}>
            {i > 0 ? <View style={styles.separator} /> : null}
            <HoldingRow holding={h} />
          </View>
        ))
      )}
      {count > 0 ? <View style={styles.separator} /> : null}
      <CashRow cashUsd={cashUsd} />
    </View>
  );
};

const styles = StyleSheet.create({
  section: { gap: 0 },
  empty: { paddingVertical: spacing.xs },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginLeft: layout.inset + 40 + spacing.sm,
  },
});
