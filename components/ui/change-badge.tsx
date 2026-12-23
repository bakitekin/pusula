import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { formatPercent } from '@/lib/market/format';
import { colors } from '@/lib/theme';

export type ChangeBadgeProps = {
  percent: number;
  /** `filled` puts the value on a soft tinted pill; `plain` is just caret + text. */
  variant?: 'filled' | 'plain';
  size?: 'sm' | 'md';
};

/**
 * A change in percent. Direction is carried three ways — sign, caret and
 * colour — so it never depends on colour alone (COL-04).
 */
export const ChangeBadge = ({ percent, variant = 'plain', size = 'md' }: ChangeBadgeProps) => {
  const up = percent >= 0;
  const color = up ? colors.up : colors.down;
  const fontSize = size === 'sm' ? 13 : 15;

  return (
    <View
      accessibilityLabel={`${up ? 'Yükseliş' : 'Düşüş'} yüzde ${Math.abs(percent).toFixed(2)}`}
      style={[
        styles.row,
        variant === 'filled' && [
          styles.pill,
          { backgroundColor: up ? colors.upSoft : colors.downSoft },
        ],
      ]}>
      <SymbolView
        name={{ ios: up ? 'arrowtriangle.up.fill' : 'arrowtriangle.down.fill', android: up ? 'arrow_drop_up' : 'arrow_drop_down' }}
        size={fontSize - 5}
        tintColor={color}
      />
      <Text style={[styles.text, { color, fontSize }]}>{formatPercent(percent)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, alignSelf: 'flex-start' },
  text: { fontWeight: '600', fontVariant: ['tabular-nums'] },
});
