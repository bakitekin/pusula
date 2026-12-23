import { SegmentedControl } from '@expo/ui/community/segmented-control';
import * as Haptics from 'expo-haptics';
import { StyleSheet } from 'react-native';

import { ASSET_CLASS_LABEL } from '@/lib/market/assets';
import { layout, spacing } from '@/lib/theme';

import { CLASS_ORDER, type SearchFilter } from './search-match';

export const FILTERS: { value: SearchFilter; label: string }[] = [
  { value: 'all', label: 'Tümü' },
  ...CLASS_ORDER.map((c) => ({ value: c, label: ASSET_CLASS_LABEL[c] })),
];

export const filterLabel = (filter: SearchFilter) =>
  FILTERS.find((f) => f.value === filter)?.label ?? 'Tümü';

/**
 * The asset-class filter: a native segmented control (SwiftUI on iOS, Compose
 * on Android) from @expo/ui. It is a filter, separate from the search text, so
 * clearing the search never resets it (NAV-07) — and it is always visible.
 */
export const ClassFilter = ({
  value,
  onChange,
}: {
  value: SearchFilter;
  onChange: (next: SearchFilter) => void;
}) => (
  <SegmentedControl
    values={FILTERS.map((f) => f.label)}
    selectedIndex={Math.max(
      0,
      FILTERS.findIndex((f) => f.value === value),
    )}
    appearance="dark"
    onChange={(e) => {
      const next = FILTERS[e.nativeEvent.selectedSegmentIndex]?.value;
      if (!next || next === value) return;
      Haptics.selectionAsync();
      onChange(next);
    }}
    style={styles.control}
  />
);

const styles = StyleSheet.create({
  control: { marginHorizontal: layout.inset, marginTop: spacing.xs, marginBottom: spacing.sm },
});
