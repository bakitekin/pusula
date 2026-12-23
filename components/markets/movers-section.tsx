import { useState } from 'react';
import { View } from 'react-native';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';

import { AssetRow } from '@/components/ui';
import { getAsset } from '@/lib/market/assets';
import { motion } from '@/lib/theme';

import { EmptyState } from './empty-state';
import { scopeLabel, type MarketFilter } from './market-filter';
import { SectionHeader } from './section-header';
import type { SegmentOption } from './segmented-picker.types';
import { SegmentedPicker } from './segmented-picker';
import { useMovers, type MoverDirection } from './use-movers';

const DIRECTION_OPTIONS: readonly SegmentOption<MoverDirection>[] = [
  { value: 'gainers', label: 'Yükselen' },
  { value: 'losers', label: 'Düşen' },
];

/** Whole board shows a longer ranking than a single class of four. */
const limitFor = (filter: MarketFilter) => (filter === 'all' ? 5 : 3);

/**
 * "Hareketliler": the biggest 1D gainers or losers within the selected
 * category. The direction persists while the tab stays mounted.
 */
export const MoversSection = ({ filter }: { filter: MarketFilter }) => {
  const [direction, setDirection] = useState<MoverDirection>('gainers');

  return (
    <View>
      <SectionHeader
        title="Hareketliler"
        detail={`${scopeLabel(filter)}, günlük değişime göre`}
        accessory={
          <SegmentedPicker
            compact
            label="Sıralama yönü"
            options={DIRECTION_OPTIONS}
            value={direction}
            onChange={setDirection}
          />
        }
      />
      {/* Remount per scope so a new filter ranks at once, without animating
          rows in from the previous list. */}
      <MoversList
        key={`${filter}:${direction}`}
        filter={filter}
        direction={direction}
        onSwitchDirection={() => setDirection(direction === 'gainers' ? 'losers' : 'gainers')}
      />
    </View>
  );
};

type MoversListProps = {
  filter: MarketFilter;
  direction: MoverDirection;
  onSwitchDirection: () => void;
};

const MoversList = ({ filter, direction, onSwitchDirection }: MoversListProps) => {
  const ids = useMovers(filter, direction, limitFor(filter));
  const reduceMotion = useReducedMotion();
  // Re-ranking slides rows to their new place so the change is legible;
  // with Reduce Motion they simply swap (MOT-03).
  const layout = reduceMotion ? undefined : LinearTransition.duration(motion.stateChangeMs);

  if (ids.length === 0) {
    const gainers = direction === 'gainers';
    return (
      <EmptyState
        symbol={{
          ios: gainers ? 'chart.line.uptrend.xyaxis' : 'chart.line.downtrend.xyaxis',
          android: gainers ? 'trending_up' : 'trending_down',
        }}
        title={gainers ? 'Bugün yükselen yok' : 'Bugün düşen yok'}
        message={`${scopeLabel(filter)} günlük değişimi ${gainers ? 'artıda' : 'ekside'} olan varlık yok.`}
        actionLabel={gainers ? 'Düşenleri göster' : 'Yükselenleri göster'}
        onAction={onSwitchDirection}
      />
    );
  }

  return (
    <View>
      {ids.map((id, index) => {
        const asset = getAsset(id);
        if (!asset) return null;
        return (
          <Animated.View key={id} layout={layout}>
            <AssetRow asset={asset} rank={index + 1} showSparkline={false} />
          </Animated.View>
        );
      })}
    </View>
  );
};
