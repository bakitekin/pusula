import type { SkFont } from '@shopify/react-native-skia';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const LOCALE = 'tr-TR';
const CLOCK: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: false };
const DAY_MONTH: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
const DAY_MONTH_YEAR: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };

/**
 * A Turkish time label for every sample of a range, worked out once per range.
 * Formatting a date needs the JS thread, and a scrub cannot afford to ask for
 * one per frame — the worklet just indexes into this array.
 *
 * - up to 2 hours: "14:37" (to the minute)
 * - up to 36 hours: "14:35" (rounded to five minutes, so labels read as times
 *   rather than as the sample interval)
 * - up to 8 days: "12 Ara 14:00"
 * - up to 6 months: "12 Ara"
 * - longer: "12 Ara 2024"
 */
export const buildTimeLabels = (spanMs: number, count: number, now: number): string[] =>
  Array.from({ length: count }, (_, i) => {
    const at = new Date(now - ((count - 1 - i) / Math.max(1, count - 1)) * spanMs);

    if (spanMs <= 2 * HOUR) {
      at.setSeconds(0, 0);
      return at.toLocaleTimeString(LOCALE, CLOCK);
    }
    if (spanMs <= 36 * HOUR) {
      at.setMinutes(Math.round(at.getMinutes() / 5) * 5, 0, 0);
      return at.toLocaleTimeString(LOCALE, CLOCK);
    }
    if (spanMs <= 8 * DAY) {
      at.setMinutes(0, 0, 0);
      return `${at.toLocaleDateString(LOCALE, DAY_MONTH)} ${at.toLocaleTimeString(LOCALE, CLOCK)}`;
    }
    if (spanMs <= 183 * DAY) return at.toLocaleDateString(LOCALE, DAY_MONTH);
    return at.toLocaleDateString(LOCALE, DAY_MONTH_YEAR);
  });

/** Advance width of every character in `chars`, measured once from a Skia font. */
export const measureAdvances = (font: SkFont, chars: string): Record<string, number> => {
  const unique = Array.from(new Set(chars)).join('');
  const widths = font.getGlyphWidths(font.getGlyphIDs(unique));
  const table: Record<string, number> = {};
  for (let i = 0; i < unique.length; i++) table[unique[i]] = widths[i];
  return table;
};

/**
 * Width of a string from a table of per-character advances. The OS draws the
 * label and cannot report its width to a worklet, so it is summed here instead.
 */
export const textWidth = (text: string, advances: Record<string, number>) => {
  'worklet';
  let total = 0;
  for (let i = 0; i < text.length; i++) total += advances[text[i]] ?? 0;
  return total;
};
