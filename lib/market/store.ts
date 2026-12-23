import { useSyncExternalStore } from 'react';

import { ASSETS, getAsset, type Asset } from './assets';
import { nextTick } from './series';

/**
 * A simulated live feed for every asset, shared by all screens.
 *
 * One timer ticks a random subset of assets at uneven intervals, so lists move
 * like a real board without re-rendering every row every frame. Each quote
 * remembers its last direction so rows can flash up/down.
 *
 * This is demo data: nothing here talks to a network.
 */

export type Quote = {
  price: number;
  /** 1 up, -1 down, 0 before the first move. */
  direction: number;
  /** Change vs. the 1D open, in percent — what lists show. */
  changePercent: number;
  /** Increments on every tick, so a row can key a flash animation on it. */
  version: number;
};

const anchors = new Map(ASSETS.map((a) => [a.id, a.price]));
const opens = new Map(ASSETS.map((a) => [a.id, a.price / (1 + a.changes['1D'] / 100)]));

let quotes: Record<string, Quote> = Object.fromEntries(
  ASSETS.map((a) => [
    a.id,
    { price: a.price, direction: 0, changePercent: a.changes['1D'], version: 0 },
  ]),
);

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | null = null;

const tick = () => {
  const next = { ...quotes };
  // Move roughly a third of the board each tick.
  for (const asset of ASSETS) {
    if (Math.random() > 0.35) continue;
    const prev = next[asset.id];
    const price = nextTick(prev.price, anchors.get(asset.id)!, asset.volatility);
    const open = opens.get(asset.id)!;
    next[asset.id] = {
      price,
      direction: Math.sign(price - prev.price),
      changePercent: ((price - open) / open) * 100,
      version: prev.version + 1,
    };
  }
  quotes = next;
  listeners.forEach((l) => l());
  schedule();
};

const schedule = () => {
  timer = setTimeout(tick, 700 + Math.random() * 900);
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (!timer) schedule();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearTimeout(timer);
      timer = null;
    }
  };
};

const getSnapshot = () => quotes;

/** Every quote. Re-renders on each tick — use in screens, not in every row. */
export const useQuotes = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

/** One asset's quote. Re-renders only when that asset ticks. */
export const useQuote = (id: string): Quote => {
  return useSyncExternalStore(
    subscribe,
    () => quotes[id],
    () => quotes[id],
  );
};

/** Latest quote without subscribing — for event handlers. */
export const peekQuote = (id: string): Quote | undefined => quotes[id];

/** The 1D open the list change is measured from. */
export const openFor = (asset: Asset) => opens.get(asset.id) ?? asset.price;

export { getAsset };
