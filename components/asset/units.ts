import type { Asset } from '@/lib/market/assets';
import { formatChange, formatPrice, grouped } from '@/lib/market/format';

/** What one unit of the asset is called in Turkish: "ETH", "ons", "gram", "EUR". */
export const unitLabel = (asset: Asset) => {
  if (asset.assetClass === 'crypto') return asset.symbol;
  // FX pairs are held in the base currency: 2,500 EUR of EUR/USD.
  if (asset.assetClass === 'forex') return asset.symbol.split('/')[0];
  if (asset.id === 'gram-altin') return 'gram';
  if (asset.id === 'brent') return 'varil';
  if (asset.symbol.includes('/')) return 'ons';
  return 'adet';
};

/** "1.6", "0.0825", "2,500" — as many decimals as the amount needs, no trailing zeros. */
export const formatQuantity = (quantity: number) => {
  const decimals = quantity >= 1000 ? 2 : quantity >= 1 ? 4 : 6;
  const text = grouped(quantity, decimals);
  return text.includes('.') ? text.replace(/\.?0+$/, '') : text;
};

/**
 * Money in the asset's quote currency with two decimals: "$2,710.62",
 * "₺49,600.00". Unlike `formatPrice(value, asset)` this is never bare, so an FX
 * position's value still reads as money rather than as a rate.
 */
const moneyFormat = (asset: Asset) =>
  ({ assetClass: 'commodity', quote: asset.quote, decimals: 2 }) as const;

export const formatMoney = (value: number, asset: Asset) => formatPrice(value, moneyFormat(asset));

export const formatMoneyChange = (delta: number, asset: Asset) =>
  formatChange(delta, moneyFormat(asset));
