import { useCallback, useMemo } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { selectionTick } from './haptics';

const FADE_IN_MS = 110;
const FADE_OUT_MS = 180;

/** `index` holds this when nothing is being read off the chart. */
export const NO_SCRUB = -1;

export type ChartScrub = {
  /** Sample under the finger, or `NO_SCRUB`. */
  index: SharedValue<number>;
  /** Crosshair x, snapped to the sample it is reading. */
  x: SharedValue<number>;
  opacity: SharedValue<number>;
  gesture: ReturnType<typeof Gesture.Pan>;
};

/**
 * Reading a value off the chart by dragging along it.
 *
 * Everything the gesture produces stays in shared values — the index, the
 * crosshair, the fade — so a finger moving across the chart never crosses onto
 * the JS thread, except for the single selection haptic when the scrub begins.
 */
export const useChartScrub = (count: number, width: number): ChartScrub => {
  const index = useSharedValue(NO_SCRUB);
  const x = useSharedValue(0);
  const opacity = useSharedValue(0);

  const step = width > 1 && count > 1 ? width / (count - 1) : 1;

  const move = useCallback(
    (px: number) => {
      'worklet';
      const i = Math.max(0, Math.min(count - 1, Math.round(px / step)));
      x.value = i * step;
      index.value = i;
    },
    [count, step, x, index],
  );

  // Rebuilt only when the geometry changes. Without this a re-render would hand
  // GestureDetector a new gesture and wipe out one that was mid-drag.
  const gesture = useMemo(
    () =>
      Gesture.Pan()
        // Horizontal intent scrubs; anything vertical is left to the scroll view.
        .activeOffsetX([-6, 6])
        .failOffsetY([-14, 14])
        .onStart((e) => {
          'worklet';
          // A module-level function, so the memoised gesture never captures a
          // fresh callback (which would rebuild it and cancel a drag).
          scheduleOnRN(selectionTick);
          opacity.value = withTiming(1, { duration: FADE_IN_MS });
          move(e.x);
        })
        .onUpdate((e) => {
          'worklet';
          move(e.x);
        })
        .onFinalize(() => {
          'worklet';
          opacity.value = withTiming(0, { duration: FADE_OUT_MS });
          index.value = NO_SCRUB;
        }),
    [move, opacity, index],
  );

  return { index, x, opacity, gesture };
};
