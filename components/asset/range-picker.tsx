import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import type { RangeId } from '@/lib/market/assets';
import { RANGES } from '@/lib/market/series';
import { colors, controls, layout } from '@/lib/theme';

import { selectionTick } from './haptics';

/** Above this text size the seven cells no longer fit one row and wrap to two. */
const WRAP_FONT_SCALE = 1.3;

export type RangePickerProps = {
  value: RangeId;
  onChange: (range: RangeId) => void;
};

/** What VoiceOver says for a cell — "1G" read aloud means nothing. */
const spokenLabel = (id: RangeId, period: string) =>
  id === 'LIVE' ? 'Canlı, son 1 saat' : period;

/**
 * The chart's range control: Canlı, 1G, 1H, 1A, 3A, 1Y, 5Y.
 *
 * A custom row rather than a native segmented control: seven segments is more
 * than a segmented control should carry on a phone, and the native one
 * truncates at large text sizes, whereas these cells keep a 44 pt target and
 * wrap onto a second row when Dynamic Type grows (TYPE-02).
 */
export const RangePicker = ({ value, onChange }: RangePickerProps) => {
  const { fontScale } = useWindowDimensions();
  const wrap = fontScale > WRAP_FONT_SCALE;

  return (
    <View style={styles.row} accessibilityRole="tablist" accessibilityLabel="Grafik aralığı">
      {RANGES.map(({ id, label, period }) => {
        const selected = id === value;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={spokenLabel(id, period)}
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              selectionTick();
              onChange(id);
            }}
            style={({ pressed }) => [
              styles.cell,
              wrap && styles.cellWrapped,
              selected && styles.cellSelected,
              pressed && !selected && styles.cellPressed,
            ]}>
            <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: layout.inset - 8,
    rowGap: 4,
  },
  cell: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: controls.minTouch,
    minHeight: controls.minTouch,
    paddingHorizontal: 4,
    marginHorizontal: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Four to a row, so seven cells settle as 4 + 3 at the largest text sizes.
  cellWrapped: { flexBasis: '22%' },
  cellSelected: { backgroundColor: colors.selection },
  cellPressed: { backgroundColor: colors.surface },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  labelSelected: { color: colors.textPrimary },
});
