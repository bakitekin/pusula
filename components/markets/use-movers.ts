import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { ASSETS, type Asset } from '@/lib/market/assets';
import { peekQuote } from '@/lib/market/store';

import type { MarketFilter } from './market-filter';

export type MoverDirection = 'gainers' | 'losers';

/**
 * How often the ranking is re-read. The feed ticks every ~0.7–1.6 s; re-sorting
 * that often would make rows jump under the user's finger (MOT-01), so the
 * order settles for a few seconds while each row's price stays live.
 */
const RESORT_MS = 2500;

const poolFor = (filter: MarketFilter): Asset[] =>
  filter === 'all' ? ASSETS : ASSETS.filter((a) => a.assetClass === filter);

/**
 * Ids of the biggest movers by live 1D change. Gainers only include assets that
 * are actually up and losers only those that are down, so "En çok düşenler"
 * never lists a rising asset just to fill the slots.
 */
const rankMovers = (filter: MarketFilter, direction: MoverDirection, limit: number) => {
  const scored = poolFor(filter).map((a) => ({
    id: a.id,
    change: peekQuote(a.id)?.changePercent ?? 0,
  }));
  const picked =
    direction === 'gainers'
      ? scored.filter((s) => s.change > 0).sort((a, b) => b.change - a.change)
      : scored.filter((s) => s.change < 0).sort((a, b) => a.change - b.change);
  return picked.slice(0, limit).map((s) => s.id);
};

const sameIds = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, i) => id === b[i]);

/** Whether VoiceOver/TalkBack is running, kept in sync with the system setting. */
const useScreenReader = () => {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isScreenReaderEnabled()
      .then((value) => alive && setEnabled(value))
      .catch(() => alive && setEnabled(false));
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setEnabled);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return enabled;
};

/**
 * The movers ranking, refreshed every `RESORT_MS`. Reads quotes with
 * `peekQuote` instead of subscribing to the whole board, so this re-renders
 * only when the order really changes; rows keep their own live subscriptions.
 *
 * Mount it under a `key` of filter + direction: a new scope then ranks
 * immediately from the lazy initializer.
 *
 * With a screen reader on, the order is held still after the first ranking so
 * rows don't move under the VoiceOver cursor; changing the filter or direction
 * ranks again.
 */
export const useMovers = (filter: MarketFilter, direction: MoverDirection, limit: number) => {
  const [ids, setIds] = useState(() => rankMovers(filter, direction, limit));
  const screenReader = useScreenReader();

  useEffect(() => {
    if (screenReader) return;
    const timer = setInterval(() => {
      const next = rankMovers(filter, direction, limit);
      setIds((prev) => (sameIds(prev, next) ? prev : next));
    }, RESORT_MS);
    return () => clearInterval(timer);
  }, [filter, direction, limit, screenReader]);

  return ids;
};
