import { useEffect, useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import Animated, { FadeIn, useSharedValue } from 'react-native-reanimated';

import { AmountDisplay } from '@/components/amount/AmountDisplay';
import { uiFont } from '@/components/font';
import { colors, motion } from '@/lib/theme';

/** Point size of the figure at the default text size; it shrinks to fit from here. */
const BASE_SIZE = 52;
/** Grows with Dynamic Type up to here, like the quote on the asset page. */
const MAX_SCALE = 1.3;
/** Canvas height per point of font size — room for a digit to roll clear of the band. */
const LINE = 1.4;

export type AmountFigureProps = {
  /** Ungrouped typed value: "", "1250", "0.5". The display adds the separators. */
  raw: string;
  /** "$" when typing dollars, "" when typing units. */
  prefix: string;
  /** The unit when typing units ("BTC", "ons", "gram"), otherwise "". */
  suffix: string;
  /** Horizontal room; the figure shrinks to fit inside it. */
  width: number;
  /** What VoiceOver reads, since the digits are drawn on a canvas. */
  accessibilityLabel: string;
};

/**
 * The typed amount, with every keystroke rolling in: a new digit rises into
 * place, a deleted one drops away, and commas duck and resurface as the groups
 * move. Remount it (by key) when the unit changes, so the new prefix or suffix
 * starts from the converted value instead of animating from the old one.
 */
export const AmountFigure = ({ raw, prefix, suffix, width, accessibilityLabel }: AmountFigureProps) => {
  const { fontScale } = useWindowDimensions();
  const size = Math.round(BASE_SIZE * Math.min(Math.max(fontScale, 1), MAX_SCALE));
  const font = useMemo(() => uiFont({ fontSize: size, fontWeight: '600' }), [size]);

  // Seeded with the current amount so a fresh mount lays it out without a roll.
  const value = useSharedValue(raw);
  useEffect(() => {
    value.set(raw);
  }, [raw, value]);

  return (
    <Animated.View
      entering={FadeIn.duration(motion.stateChangeMs)}
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel}
      accessibilityLiveRegion="polite">
      <AmountDisplay
        // A new size means new metrics; start over rather than reflow stale ones.
        key={size}
        value={value}
        font={font}
        width={width}
        height={Math.round(size * LINE)}
        prefix={prefix}
        suffix={suffix}
        color={raw === '' ? colors.textSecondary : colors.textPrimary}
        dipSeparators
      />
    </Animated.View>
  );
};
