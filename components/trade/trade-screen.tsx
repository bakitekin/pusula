import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getAsset } from '@/lib/market/assets';
import { colors, layout, spacing, type } from '@/lib/theme';

import { ActionButton } from './action-button';
import { TradeTicket } from './trade-ticket';
import { TradeTopBar } from './trade-top-bar';

/**
 * `trade/[id]?side=buy|sell`, presented as a native form sheet without a
 * header. Resolves the asset and hands over to the ticket; a link to an asset
 * that doesn't exist explains itself and offers a way out (NAV-08).
 */
export const TradeScreen = () => {
  const { id, side } = useLocalSearchParams<{ id: string; side?: 'buy' | 'sell' }>();
  const asset = getAsset(String(id ?? ''));

  if (!asset) return <TradeNotFound />;
  // Keyed by asset so a new id starts a fresh ticket instead of reusing typed amounts.
  return <TradeTicket key={asset.id} asset={asset} initialSide={side === 'sell' ? 'sell' : 'buy'} />;
};

const TradeNotFound = () => {
  const insets = useSafeAreaInsets();
  const close = () => router.back();

  return (
    // collapsable={false}: on iOS 26 react-native-screens looks for a ScrollView among the
    // sheet's direct children and resizes it; a flattened root exposes every child to that.
    <View style={styles.sheet} collapsable={false}>
      <TradeTopBar title="Emir verilemiyor" onClose={close} />
      <View style={styles.body}>
        <SymbolView
          name={{ ios: 'questionmark.circle', android: 'help' }}
          size={48}
          tintColor={colors.textSecondary}
        />
        <Text style={styles.title} accessibilityRole="header">
          Varlık bulunamadı
        </Text>
        <Text style={styles.text}>
          Bu bağlantıdaki varlık listede yok. Sayfayı kapatıp Piyasalar ya da Ara sekmesinden başka bir
          varlık seçebilirsin.
        </Text>
      </View>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <ActionButton label="Kapat" onPress={close} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.background },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: layout.inset,
    gap: spacing.sm,
  },
  title: { ...type.title, color: colors.textPrimary, textAlign: 'center' },
  text: { ...type.callout, color: colors.textSecondary, textAlign: 'center' },
  footer: { paddingHorizontal: layout.inset },
});
