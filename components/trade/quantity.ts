import type { Asset } from '@/lib/market/assets';
import { grouped } from '@/lib/market/format';

/**
 * Quantity rules shared by the trade sheet and the portfolio.
 *
 * Crypto trades in fractions (0.0825 BTC), commodities in a few decimals of an
 * ounce, gram or barrel, and FX pairs in whole units of the base currency
 * (2,500 EUR). The trade sheet uses the same digits for entry, rounding and
 * display, so what the user types is exactly what gets ordered.
 */

type QtyAsset = Pick<Asset, 'id' | 'assetClass' | 'symbol' | 'price'>;

/** Fraction digits a quantity of this asset is entered and shown with. */
export const quantityDecimals = (asset: QtyAsset) => {
  if (asset.assetClass === 'crypto') {
    if (asset.price >= 10_000) return 6;
    if (asset.price >= 100) return 4;
    return 2;
  }
  if (asset.assetClass === 'commodity') return 3;
  return 0;
};

const COMMODITY_UNITS: Record<string, string> = {
  xau: 'ons',
  xag: 'ons',
  'gram-altin': 'gram',
  brent: 'varil',
};

/** What one unit of the asset is called: "BTC", "ons", "gram", "EUR". */
export const unitLabel = (asset: QtyAsset) => {
  if (asset.assetClass === 'crypto') return asset.symbol;
  if (asset.assetClass === 'forex') return asset.symbol.split('/')[0];
  return COMMODITY_UNITS[asset.id] ?? asset.symbol;
};

/** The quote currency's code, shown after bare FX prices: "1 EUR = 1.08425 USD". */
export const quoteCode = (asset: Pick<Asset, 'quote'>) => asset.quote;

/** Floors toward zero at `decimals` digits, tolerant of float noise (0.0825 stays 0.0825). */
export const floorTo = (value: number, decimals: number) => {
  const f = 10 ** decimals;
  return Math.floor(value * f + 1e-7) / f;
};

/** Removes trailing fraction zeros: "0.082500" → "0.0825", "2,500.000" → "2,500". */
export const trimZeros = (text: string) =>
  text.includes('.') ? text.replace(/0+$/, '').replace(/\.$/, '') : text;

/** "0.0825", "2,500", "1.25" — grouped, trailing zeros trimmed, no unit. */
export const formatQtyNumber = (quantity: number, asset: QtyAsset) =>
  trimZeros(grouped(quantity, quantityDecimals(asset)));

/** "0.0825 BTC", "2,500 EUR", "20 gram". */
export const formatQty = (quantity: number, asset: QtyAsset) =>
  `${formatQtyNumber(quantity, asset)} ${unitLabel(asset)}`;

/** The smallest quantity that can be ordered: 1 EUR, 0.001 ons, 0.000001 BTC. */
export const minQuantity = (asset: QtyAsset) => 10 ** -quantityDecimals(asset);

/** A number as a plain string for the amount field ("4250.5"), never in exponent form. */
export const toInputString = (value: number, decimals: number) =>
  trimZeros(floorTo(value, decimals).toFixed(decimals));
