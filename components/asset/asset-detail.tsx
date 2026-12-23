import { HeaderHeightContext } from 'expo-router/react-navigation';
import { use, useMemo, useState } from 'react';
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
// Gesture Handler's scroll view, so the chart's horizontal pan can win over the
// vertical scroll — the platform one never yields.
import { ScrollView } from 'react-native-gesture-handler';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';

import { PAD_RIGHT } from '@/components/token/PriceChart';
import { usePaced } from '@/components/token/usePaced';
import { DemoNotice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import type { Asset, RangeId } from '@/lib/market/assets';
import { buildAssetSeries, getRange } from '@/lib/market/series';
import { openFor, peekQuote } from '@/lib/market/store';
import { colors, layout } from '@/lib/theme';

import { AssetChart } from './asset-chart';
import { AssetHeader } from './asset-header';
import { AssetInfo } from './asset-info';
import { SCRUB_SAMPLE_MS } from './layout';
import { PositionCard } from './position-card';
import { PriceHeader } from './price-header';
import { RangePicker } from './range-picker';
import { TradeActions } from './trade-actions';
import { NO_SCRUB, useChartScrub } from './use-chart-scrub';

/** Scroll distance past the resting position after which the bar shows the symbol. */
const TITLE_AFTER = 60;

/** The detail page for one known asset: quote, chart, actions, position, facts. */
export const AssetDetail = ({ asset }: { asset: Asset }) => {
  const { width } = useWindowDimensions();
  // Read from context rather than `useHeaderHeight`, which throws without a header.
  const headerHeight = use(HeaderHeightContext) ?? 0;
  const { holdings } = useAccount();
  const holding = holdings.find((h) => h.assetId === asset.id);

  const [range, setRange] = useState<RangeId>('1D');
  // Every range finishes on the quote the page opened with. Built from the live
  // price instead, each tick would rebuild the series and cut off a scrub.
  const [closeAtMount] = useState(() => peekQuote(asset.id)?.price ?? asset.price);
  const series = useMemo(
    () => buildAssetSeries(asset, range, closeAtMount),
    [asset, range, closeAtMount],
  );
  // 1G is measured from the same open the list rows use, so the page and the
  // row it was opened from always show the same change.
  const open = range === '1D' ? openFor(asset) : series.open;
  const values = series.values;

  // Fed by PriceHeader from the shared store — there is no separate feed here.
  const live = useSharedValue(closeAtMount);
  const direction = useSharedValue(0);

  // The line stops short of the right edge to leave the live marker room, so
  // the crosshair is laid out over the same span.
  const scrub = useChartScrub(values.length, width - PAD_RIGHT);

  /** The number under the finger, or the live quote when there is no finger. */
  const raw = useDerivedValue(() => {
    const i = scrub.index.value;
    return i === NO_SCRUB ? live.value : values[i];
  }, [values]);
  const scrubbing = useDerivedValue(() => scrub.index.value !== NO_SCRUB);
  // Paced while a finger is down, so the rolling digits are never asked to start
  // a new roll before the last one has landed. Price, change and caret all read
  // this one value, so they always describe the same sample.
  const shown = usePaced(raw, scrubbing, SCRUB_SAMPLE_MS, closeAtMount);

  const [showTitle, setShowTitle] = useState(false);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    // At rest the offset sits at minus the header height (the content starts
    // under the transparent bar), so measure from there.
    const scrolled = e.nativeEvent.contentOffset.y + headerHeight > TITLE_AFTER;
    if (scrolled !== showTitle) setShowTitle(scrolled);
  };

  return (
    <>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={styles.root}
        contentContainerStyle={styles.content}
        onScroll={onScroll}
        scrollEventThrottle={32}>
        <PriceHeader
          asset={asset}
          live={live}
          direction={direction}
          shown={shown}
          scrubbing={scrubbing}
          open={open}
          period={getRange(range).period}
        />

        <View style={styles.chartGroup}>
          <AssetChart
            asset={asset}
            range={range}
            values={values}
            losing={asset.changes[range] < 0}
            scrub={scrub}
            width={width}
          />
          <RangePicker value={range} onChange={setRange} />
        </View>

        <TradeActions asset={asset} holds={holding != null && holding.quantity > 0} />

        {holding ? <PositionCard asset={asset} holding={holding} /> : null}

        <AssetInfo asset={asset} />

        <DemoNotice />
      </ScrollView>

      <AssetHeader asset={asset} showTitle={showTitle} />
    </>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingTop: 8, paddingBottom: 32, gap: layout.sectionGap - 4 },
  chartGroup: { marginTop: 4, gap: 8 },
});
