import { useSegments } from 'expo-router';
import { useCallback } from 'react';

import type { OrderSide } from './account';

/**
 * Tabs share their detail and trade routes through the
 * `(index,watchlist,portfolio,search)` array group. An absolute `/asset/eth`
 * would resolve to the first group and throw the user over to Piyasalar, so
 * hrefs are built from the group the current screen lives in — pushing from
 * İzleme stays in İzleme (NAV-03).
 */
export const useTabGroup = () => {
  const segments = useSegments() as string[];
  const group = segments.find((s) => /^\((index|watchlist|portfolio|search)\)$/.test(s));
  return group ?? '(index)';
};

export const useAssetHref = () => {
  const group = useTabGroup();
  return useCallback((id: string) => `/${group}/asset/${id}` as const, [group]);
};

export const useTradeHref = () => {
  const group = useTabGroup();
  return useCallback(
    (id: string, side: OrderSide = 'buy') => `/${group}/trade/${id}?side=${side}` as const,
    [group],
  );
};
