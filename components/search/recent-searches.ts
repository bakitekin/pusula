import { useSyncExternalStore } from 'react';

import { fold } from './search-match';

/**
 * Recent search terms, kept in memory for the session only (nothing is
 * persisted). Newest first, case/diacritic duplicates collapsed.
 */

const MAX = 5;

let recent: string[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const getSnapshot = () => recent;

export const useRecentSearches = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

export const addRecentSearch = (term: string) => {
  const t = term.trim();
  if (!t) return;
  const key = fold(t);
  if (recent[0] && fold(recent[0]) === key) return;
  recent = [t, ...recent.filter((r) => fold(r) !== key)].slice(0, MAX);
  emit();
};

export const clearRecentSearches = () => {
  if (recent.length === 0) return;
  recent = [];
  emit();
};
