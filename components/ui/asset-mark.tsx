import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import type { Asset } from '@/lib/market/assets';

export type AssetMarkProps = {
  asset: Pick<Asset, 'tint' | 'symbolName' | 'materialName'>;
  size?: number;
};

/** An asset's mark: its SF Symbol on a tinted disc. Decorative — rows label the asset. */
export const AssetMark = ({ asset, size = 40 }: AssetMarkProps) => (
  <View
    accessible={false}
    importantForAccessibility="no-hide-descendants"
    style={[
      styles.disc,
      { width: size, height: size, borderRadius: size / 2, backgroundColor: asset.tint },
    ]}>
    <SymbolView
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      name={{ ios: asset.symbolName as any, android: asset.materialName as any }}
      size={Math.round(size * 0.48)}
      tintColor="#0A0A0C"
      weight="semibold"
    />
  </View>
);

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center' },
});
