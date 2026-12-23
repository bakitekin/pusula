import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { DEMO_NOTICE } from '@/lib/market/assets';
import { colors, layout } from '@/lib/theme';

/**
 * Says plainly that prices are demo data. Every screen that shows a price
 * renders this once, so a made-up figure is never presented as a real quote.
 */
export const DemoNotice = ({ inset = true }: { inset?: boolean }) => (
  <View style={[styles.row, inset && { marginHorizontal: layout.inset }]}>
    <SymbolView name={{ ios: 'info.circle', android: 'info' }} size={13} tintColor={colors.textSecondary} />
    <Text style={styles.text}>{DEMO_NOTICE}</Text>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { color: colors.textSecondary, fontSize: 13 },
});
