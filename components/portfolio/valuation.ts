import type { Holding } from '@/lib/account';
import { getAsset, type Asset, type AssetClass } from '@/lib/market/assets';
import { usd } from '@/lib/market/format';
import { openFor, type Quote } from '@/lib/market/store';

/**
 * Pure portfolio maths. Everything takes the quotes it needs as arguments
 * instead of peeking at the store, so a component that subscribes with
 * `useQuotes()` / `useQuote()` recomputes on every tick — the React Compiler
 * would otherwise cache a peek-based result on `holdings` alone.
 *
 * Prices and `avgCost` are in the asset's quote currency (USD, TRY or JPY).
 * Gains are computed in that currency first and converted to USD after, so a
 * TRY-quoted asset never shows a fake loss from mixing currencies.
 */

type Ccy = Asset['quote'];

/** The FX pair that converts a quote currency to USD, or null for USD. */
export const fxQuoteId = (ccy: Ccy) => (ccy === 'TRY' ? 'usdtry' : ccy === 'JPY' ? 'usdjpy' : null);

/** Fallbacks match `lib/account.ts` in case a quote is missing. */
const FX_FALLBACK: Record<Ccy, number> = { USD: 1, TRY: 34.6, JPY: 151.5 };

/** Converts `value` in `ccy` to USD at the given USD/ccy price. */
export const toUsdAt = (value: number, ccy: Ccy, fxPrice: number | undefined) =>
  ccy === 'USD' ? value : value / (fxPrice ?? FX_FALLBACK[ccy]);

/** USD/ccy price from a full quotes snapshot. */
export const fxFrom = (ccy: Ccy, quotes: Record<string, Quote>) => {
  const id = fxQuoteId(ccy);
  return id ? quotes[id]?.price : 1;
};

export type HoldingValue = {
  asset: Asset;
  quantity: number;
  /** Live price in the quote currency. */
  price: number;
  valueUsd: number;
  /** Change since the 1D open, in USD. */
  todayUsd: number;
  /** Unrealized gain vs. average cost, in USD. */
  pnlUsd: number;
  pnlPercent: number;
};

/** Values one holding at a live price and USD/ccy rate. */
export const valueHolding = (
  holding: Holding,
  price: number,
  fxPrice: number | undefined,
): HoldingValue | null => {
  const asset = getAsset(holding.assetId);
  if (!asset) return null;
  const { quantity, avgCost } = holding;
  const ccy = asset.quote;
  return {
    asset,
    quantity,
    price,
    valueUsd: toUsdAt(price * quantity, ccy, fxPrice),
    todayUsd: toUsdAt((price - openFor(asset)) * quantity, ccy, fxPrice),
    pnlUsd: toUsdAt((price - avgCost) * quantity, ccy, fxPrice),
    pnlPercent: avgCost > 0 ? ((price - avgCost) / avgCost) * 100 : 0,
  };
};

export type AllocationKey = AssetClass | 'cash';

export type Overview = {
  totalUsd: number;
  holdingsUsd: number;
  cashUsd: number;
  todayUsd: number;
  /** Today's change as a share of the account's value at the 1D open (cash included). */
  todayPercent: number;
  allocation: { key: AllocationKey; valueUsd: number; percent: number }[];
};

const ORDER: AllocationKey[] = ['crypto', 'commodity', 'forex', 'cash'];

/**
 * Account-level figures from a quotes snapshot.
 *
 * Today's change: for each holding `(price − 1D open) × quantity`, converted to
 * USD at the live FX rate, summed. The percentage divides that sum by what the
 * whole account (holdings + cash) was worth at the open: `total − today`.
 */
export const overview = (
  holdings: Holding[],
  cashUsd: number,
  quotes: Record<string, Quote>,
): Overview => {
  const byClass: Record<AllocationKey, number> = { crypto: 0, commodity: 0, forex: 0, cash: cashUsd };
  let holdingsUsd = 0;
  let todayUsd = 0;

  for (const h of holdings) {
    const asset = getAsset(h.assetId);
    if (!asset) continue;
    const v = valueHolding(h, quotes[h.assetId]?.price ?? asset.price, fxFrom(asset.quote, quotes));
    if (!v) continue;
    holdingsUsd += v.valueUsd;
    todayUsd += v.todayUsd;
    byClass[asset.assetClass] += v.valueUsd;
  }

  const totalUsd = holdingsUsd + cashUsd;
  const openTotal = totalUsd - todayUsd;
  return {
    totalUsd,
    holdingsUsd,
    cashUsd,
    todayUsd,
    todayPercent: openTotal > 0 ? (todayUsd / openTotal) * 100 : 0,
    allocation: ORDER.map((key) => ({
      key,
      valueUsd: byClass[key],
      percent: totalUsd > 0 ? (byClass[key] / totalUsd) * 100 : 0,
    })),
  };
};

/** "+$1,234.56" / "-$12.00" — `usd()` drops the plus sign, P/L needs it. */
export const signedUsd = (value: number) =>
  `${value <= -0.005 ? '-' : '+'}${usd(Math.abs(value))}`;
