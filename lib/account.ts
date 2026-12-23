import { useSyncExternalStore } from 'react';

import { getAsset } from './market/assets';
import { peekQuote } from './market/store';

/**
 * Demo account state: watchlist, holdings, cash and order history. Lives in
 * memory for the session only — there is no backend and nothing is persisted.
 *
 * Prices are quoted in different currencies (USD, TRY, JPY); portfolio totals
 * convert to USD with the demo USD/TRY and USD/JPY quotes.
 */

export type Holding = { assetId: string; quantity: number; avgCost: number };

export type OrderSide = 'buy' | 'sell';

export type Order = {
  id: string;
  assetId: string;
  side: OrderSide;
  quantity: number;
  price: number;
  /** Value in USD at execution. */
  valueUsd: number;
  at: number;
  status: 'filled' | 'rejected';
  reason?: string;
};

type State = {
  watchlist: string[];
  holdings: Holding[];
  cashUsd: number;
  orders: Order[];
};

let state: State = {
  watchlist: ['btc', 'eth', 'xau', 'eurusd', 'usdtry'],
  holdings: [
    { assetId: 'btc', quantity: 0.0825, avgCost: 81240.0 },
    { assetId: 'eth', quantity: 1.6, avgCost: 2210.5 },
    { assetId: 'xau', quantity: 1.25, avgCost: 2380.0 },
    { assetId: 'gram-altin', quantity: 20, avgCost: 2480.0 },
    { assetId: 'eurusd', quantity: 2500, avgCost: 1.0712 },
  ],
  cashUsd: 4250,
  orders: [],
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getSnapshot = () => state;

export const useAccount = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

// ── Currency ────────────────────────────────────────────────────────────────

/** Converts a value in an asset's quote currency to USD using demo FX quotes. */
export const toUsd = (value: number, quote: 'USD' | 'TRY' | 'JPY') => {
  if (quote === 'USD') return value;
  if (quote === 'TRY') return value / (peekQuote('usdtry')?.price ?? 34.6);
  return value / (peekQuote('usdjpy')?.price ?? 151.5);
};

/** Current USD value of one unit of an asset. */
export const unitUsd = (assetId: string) => {
  const asset = getAsset(assetId);
  if (!asset) return 0;
  return toUsd(peekQuote(assetId)?.price ?? asset.price, asset.quote);
};

// ── Watchlist ───────────────────────────────────────────────────────────────

export const isWatched = (assetId: string) => state.watchlist.includes(assetId);

export const toggleWatch = (assetId: string) => {
  state = {
    ...state,
    watchlist: isWatched(assetId)
      ? state.watchlist.filter((id) => id !== assetId)
      : [...state.watchlist, assetId],
  };
  emit();
};

export const moveWatch = (from: number, to: number) => {
  const list = [...state.watchlist];
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
  state = { ...state, watchlist: list };
  emit();
};

// ── Orders ──────────────────────────────────────────────────────────────────

/**
 * Executes a demo market order at the current demo quote. Validates cash and
 * holdings, so the trade screen can show a real rejection instead of faking a
 * success (design rule FORM-09 / INT-05).
 */
export const placeDemoOrder = (assetId: string, side: OrderSide, quantity: number): Order => {
  const asset = getAsset(assetId);
  const price = peekQuote(assetId)?.price ?? asset?.price ?? 0;
  const valueUsd = asset ? toUsd(price * quantity, asset.quote) : 0;
  const base = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    assetId,
    side,
    quantity,
    price,
    valueUsd,
    at: Date.now(),
  };

  const reject = (reason: string): Order => {
    const order: Order = { ...base, status: 'rejected', reason };
    state = { ...state, orders: [order, ...state.orders] };
    emit();
    return order;
  };

  if (!asset || quantity <= 0) return reject('Geçersiz miktar.');

  const holding = state.holdings.find((h) => h.assetId === assetId);

  if (side === 'buy') {
    if (valueUsd > state.cashUsd + 1e-9) return reject('Demo bakiyen bu işlem için yetersiz.');
    const nextHolding: Holding = holding
      ? {
          assetId,
          quantity: holding.quantity + quantity,
          avgCost:
            (holding.avgCost * holding.quantity + price * quantity) /
            (holding.quantity + quantity),
        }
      : { assetId, quantity, avgCost: price };
    state = {
      ...state,
      cashUsd: state.cashUsd - valueUsd,
      holdings: holding
        ? state.holdings.map((h) => (h.assetId === assetId ? nextHolding : h))
        : [...state.holdings, nextHolding],
    };
  } else {
    if (!holding || holding.quantity + 1e-12 < quantity) {
      return reject('Elindeki miktardan fazlasını satamazsın.');
    }
    const left = holding.quantity - quantity;
    state = {
      ...state,
      cashUsd: state.cashUsd + valueUsd,
      holdings:
        left <= 1e-12
          ? state.holdings.filter((h) => h.assetId !== assetId)
          : state.holdings.map((h) => (h.assetId === assetId ? { ...h, quantity: left } : h)),
    };
  }

  const order: Order = { ...base, status: 'filled' };
  state = { ...state, orders: [order, ...state.orders] };
  emit();
  return order;
};
