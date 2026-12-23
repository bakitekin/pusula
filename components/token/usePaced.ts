import {
  cancelAnimation,
  ReduceMotion,
  useAnimatedReaction,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

/**
 * A copy of `source` that only moves on a fixed cadence while `paced` is set,
 * and follows it freely the rest of the time.
 *
 * This exists because a scrubbing finger rewrites the quote on every frame, and
 * every rewrite starts a fresh odometer roll. A roll takes about 220ms to land,
 * so at 60 or 120 rewrites a second they pile up — two or three values end up
 * smeared through the clip band at once, and glyphs get yanked out of slots that
 * their roll-out had not finished with. Sampling on a cadence instead means one
 * roll finishes before the next starts, and the number reads the same whether
 * the finger crawls or flies.
 *
 * It is a resample rather than a throttle: each tick republishes whatever the
 * source says at that instant, so there is no pending value to flush and the
 * output can never be left stale — the case a plain throttle gets wrong is a
 * finger that moves fast and then stops without lifting.
 *
 * Everything here runs on the UI thread. The metronome is a single repeating
 * animation, started and stopped by the flag, so nothing is running once the
 * finger is gone — and the tick is the repeat's own completion callback rather
 * than a mapper watching a clock, so no work happens between beats.
 */
export const usePaced = <T>(
  source: SharedValue<T>,
  paced: SharedValue<boolean>,
  intervalMs: number,
  /** Where the output starts. Passed in rather than read off `source`, which
   *  during render is a shared-value read Reanimated rightly complains about. */
  initial: T,
): SharedValue<T> => {
  const out = useSharedValue<T>(initial);
  /**
   * Carries the metronome. Its value is never read — `withRepeat` calls the
   * inner animation's callback on every repetition, and that is the beat.
   */
  const tick = useSharedValue(0);

  // Free-running: the output simply follows the source. Reading `paced` in the
  // body rather than the prepare is deliberate — the mapper should wake on the
  // source alone, not on the flag.
  useAnimatedReaction(
    () => source.value,
    (next) => {
      if (!paced.value) out.value = next;
    },
  );

  useAnimatedReaction(
    () => paced.value,
    (now, before) => {
      if (now === before) return;
      if (now) {
        // Land the sample under the finger at once, then pace from there.
        out.value = source.value;
        tick.value = 0;
        tick.value = withRepeat(
          withTiming(
            1,
            {
              duration: intervalMs,
              // This is a clock, not decoration. Left on the default the
              // system's reduce-motion setting would collapse it, `withRepeat`
              // would stop after one pass, and the quote would freeze partway
              // through a scrub.
              reduceMotion: ReduceMotion.Never,
            },
            (finished) => {
              'worklet';
              // Fires once per repetition — and once more with false when the
              // animation is cancelled on release, which is not a beat.
              if (finished) out.value = source.value;
            },
          ),
          -1,
          false,
          undefined,
          ReduceMotion.Never,
        );
      } else {
        cancelAnimation(tick);
        // Whatever the source became on release — the live quote — lands now
        // rather than waiting out the rest of a cycle.
        out.value = source.value;
      }
    },
    [intervalMs],
  );

  return out;
};
