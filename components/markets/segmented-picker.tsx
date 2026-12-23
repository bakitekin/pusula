import { SegmentedControl } from '@expo/ui/community/segmented-control';
import * as Haptics from 'expo-haptics';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/lib/theme';

import type { SegmentedPickerProps } from './segmented-picker.types';

/**
 * Fallback for platforms without the SwiftUI picker (Android, web): the
 * `@expo/ui` drop-in segmented control, which renders natively there.
 * Same props as `segmented-picker.ios.tsx`.
 */
export function SegmentedPicker<T extends string>({
  options,
  value,
  onChange,
  label,
  compact = false,
}: SegmentedPickerProps<T>) {
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  return (
    <View accessibilityLabel={label} style={compact ? styles.compact : styles.fill}>
      <SegmentedControl
        values={options.map((option) => option.label)}
        selectedIndex={selectedIndex}
        appearance="dark"
        tintColor={colors.accent}
        onChange={(event) => {
          const next = options[event.nativeEvent.selectedSegmentIndex];
          if (!next || next.value === value) return;
          void Haptics.selectionAsync();
          onChange(next.value);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { alignSelf: 'stretch' },
  compact: { minWidth: 176 },
});
