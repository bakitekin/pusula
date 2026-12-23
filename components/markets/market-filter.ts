import { ASSET_CLASS_LABEL, type AssetClass } from '@/lib/market/assets';

import type { SegmentOption } from './segmented-picker.types';

/** What the category control scopes the lists to. */
export type MarketFilter = 'all' | AssetClass;

/** Section order on the "Tümü" view. */
export const CLASS_ORDER: readonly AssetClass[] = ['crypto', 'commodity', 'forex'];

export const FILTER_OPTIONS: readonly SegmentOption<MarketFilter>[] = [
  { value: 'all', label: 'Tümü' },
  ...CLASS_ORDER.map((c) => ({ value: c, label: ASSET_CLASS_LABEL[c] })),
];

/** "Tüm piyasalarda" / "Kripto içinde" — says which scope a section is ranked in. */
export const scopeLabel = (filter: MarketFilter) =>
  filter === 'all' ? 'Tüm piyasalarda' : `${ASSET_CLASS_LABEL[filter]} içinde`;
