import { Host } from '@expo/ui';
import { Picker, Text } from '@expo/ui/swift-ui';
import { labelsHidden, pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';
import * as Haptics from 'expo-haptics';
import { StyleSheet } from 'react-native';

import type { SegmentedPickerProps } from './segmented-picker.types';

/**
 * A native SwiftUI segmented picker. The universal `Picker` from `@expo/ui`
 * only offers `menu` and `wheel` appearances, so the segmented style comes from
 * the SwiftUI layer here, with `segmented-picker.tsx` as the other-platform
 * fallback.
 *
 * `compact` lets the host take the control's ideal width, so it grows with
 * Dynamic Type instead of truncating the segment labels (TYPE-02).
 */
export function SegmentedPicker<T extends string>({
  options,
  value,
  onChange,
  label,
  compact = false,
}: SegmentedPickerProps<T>) {
  const select = (next: T) => {
    if (next === value) return;
    void Haptics.selectionAsync();
    onChange(next);
  };

  return (
    <Host
      matchContents={compact ? true : { vertical: true }}
      colorScheme="dark"
      ignoreSafeArea="all"
      style={compact ? undefined : styles.fill}>
      <Picker<T>
        label={label}
        selection={value}
        onSelectionChange={select}
        modifiers={[pickerStyle('segmented'), labelsHidden()]}>
        {options.map((option) => (
          <Text key={option.value} modifiers={[tag(option.value)]}>
            {option.label}
          </Text>
        ))}
      </Picker>
    </Host>
  );
}

const styles = StyleSheet.create({
  fill: { alignSelf: 'stretch' },
});
