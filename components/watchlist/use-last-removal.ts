import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { isWatched, moveWatch, toggleWatch } from '@/lib/account';
import { getAsset } from '@/lib/market/assets';

export type Removal = { id: string; index: number };

/**
 * Watches the watchlist for a single removal — from the edit mode, a row's
 * long-press menu or the detail page alike — and offers to undo the last one
 * at its old position (INT-07). The offer stays until it is used, dismissed,
 * replaced by a newer removal, or the asset is added back some other way.
 */
export const useLastRemoval = (watchlist: string[]) => {
  const [previous, setPrevious] = useState(watchlist);
  const [removal, setRemoval] = useState<Removal | null>(null);

  // Derive from the previous render's list (React's "adjust state on change"
  // pattern) so no effect has to run before the undo row can appear.
  if (previous !== watchlist) {
    setPrevious(watchlist);
    if (watchlist.length === previous.length - 1) {
      const index = previous.findIndex((id) => !watchlist.includes(id));
      if (index !== -1) setRemoval({ id: previous[index], index });
    }
  }

  const pending = removal && !watchlist.includes(removal.id) ? removal : null;

  // Announce only while this screen is on screen: a removal made on the detail
  // page above it must not point VoiceOver at a button it can't reach yet.
  // Coming back with an undo pending announces it then, when the row is reachable.
  const focused = useIsFocused();
  useEffect(() => {
    if (!removal || !focused) return;
    const name = getAsset(removal.id)?.name ?? removal.id;
    AccessibilityInfo.announceForAccessibility(
      `${name} izleme listesinden çıkarıldı. Geri almak için Geri al düğmesini kullan.`,
    );
  }, [removal, focused]);

  const undo = () => {
    setRemoval(null);
    // Toggling an asset that was re-added meanwhile would remove it again.
    if (!pending || isWatched(pending.id)) return;
    const end = watchlist.length;
    toggleWatch(pending.id);
    const target = Math.min(pending.index, end);
    if (target !== end) moveWatch(end, target);
    const name = getAsset(pending.id)?.name ?? pending.id;
    AccessibilityInfo.announceForAccessibility(`${name} izleme listesine geri eklendi.`);
  };

  const dismiss = () => setRemoval(null);

  return { removal: pending, undo, dismiss };
};
