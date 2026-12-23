import { useLocalSearchParams } from 'expo-router';

import { getAsset } from '@/lib/market/assets';

import { AssetDetail } from './asset-detail';
import { AssetNotFound } from './asset-not-found';

/**
 * Route entry for `asset/[id]`. Resolves the id before any quote hook runs —
 * an unknown id has no quote — and shows an explanation with a way out instead
 * of a blank page (NAV-08).
 */
export const AssetScreen = () => {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const asset = id ? getAsset(id) : undefined;

  if (!asset) return <AssetNotFound id={id} />;
  // Keyed so landing on another asset in the same screen starts from fresh state.
  return <AssetDetail key={asset.id} asset={asset} />;
};
