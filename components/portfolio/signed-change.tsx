import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { formatPercent } from '@/lib/market/format';
import { colors } from '@/lib/theme';

import { signedUsd } from './valuation';

export type SignedChangeProps = {
  valueUsd: number;
  percent: number;
  size?: 'sm' | 'md';
  /** Trailing context in neutral text, e.g. "bugün". */
  suffix?: string;
};

/** Spoken form of a change: "artı 312.40 dolar, yüzde 1.29". */
export const describeChange = (valueUsd: number, percent: number) => {
  const up = valueUsd > -0.005;
  return `${up ? 'artı' : 'eksi'} ${Math.abs(valueUsd).toFixed(2)} dolar, yüzde ${Math.abs(percent).toFixed(2)}`;
};

/**
 * A money change with its percentage: "▲ +$312.40 (+1.29%)". Direction is
 * carried by sign, caret and colour together (COL-04).
 */
export const SignedChange = ({ valueUsd, percent, size = 'md', suffix }: SignedChangeProps) => {
  const up = valueUsd > -0.005;
  const color = up ? colors.up : colors.down;
  const fontSize = size === 'sm' ? 13 : 15;

  return (
    <View style={styles.row} accessible={false}>
      <SymbolView
        name={{
          ios: up ? 'arrowtriangle.up.fill' : 'arrowtriangle.down.fill',
          android: up ? 'arrow_drop_up' : 'arrow_drop_down',
        }}
        size={fontSize - 5}
        tintColor={color}
      />
      <Text style={[styles.text, { color, fontSize }]}>
        {signedUsd(valueUsd)} ({formatPercent(percent)})
        {suffix ? <Text style={styles.suffix}> {suffix}</Text> : null}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  text: { fontWeight: '600', fontVariant: ['tabular-nums'], flexShrink: 1 },
  suffix: { color: colors.textSecondary, fontWeight: '400' },
});
