import type { SkFont } from '@shopify/react-native-skia';

/**
 * The Skia font is created once at this size and every glyph is drawn through a
 * scale transform, so we never rasterise above 1x and the text stays crisp as it
 * shrinks to fit.
 */
export const BASE_FONT_SIZE = 88;

export type Token = {
  /**
   * Stable identity of a character across edits. Digits are keyed by their index
   * from the *left* (typing appends, so existing digits keep their key) and
   * separators by how many digits sit to their right (`sep3`, `sep6`, ...), which
   * is also invariant. That is what lets a comma slide into place while the
   * digits around it flow outwards, instead of every glyph being recycled.
   */
  key: string;
  char: string;
};

/**
 * Splits a raw input string ("", "1234", "1234.5") into keyed characters.
 * `prefix` is the currency mark drawn before the digits ("$", "₺", "¥"); pass
 * an empty string for a bare quote such as an FX pair. `suffix` is a unit drawn
 * after them, one space apart ("0.5 BTC", "20 gram"); its keys count from its
 * own start, so it keeps its glyphs and slides as digits come and go.
 */
export const tokenize = (value: string, prefix = '$', suffix = ''): Token[] => {
  'worklet';
  const tokens: Token[] = prefix ? [{ key: 'sym', char: prefix }] : [];

  const dot = value.indexOf('.');
  const intPart = dot === -1 ? value : value.slice(0, dot);
  const fracPart = dot === -1 ? null : value.slice(dot + 1);

  const isPlaceholder = intPart.length === 0;
  const digits = isPlaceholder ? '0' : intPart;

  for (let i = 0; i < digits.length; i++) {
    const fromRight = digits.length - i;
    if (i > 0 && fromRight % 3 === 0) {
      tokens.push({ key: `sep${fromRight}`, char: ',' });
    }
    // The placeholder zero gets its own key so it animates *out* as the first
    // typed digit animates in, rather than silently swapping glyph.
    tokens.push({ key: isPlaceholder ? 'zero' : `int${i}`, char: digits[i] });
  }

  if (fracPart !== null) {
    tokens.push({ key: 'dot', char: '.' });
    for (let i = 0; i < fracPart.length; i++) {
      tokens.push({ key: `frac${i}`, char: fracPart[i] });
    }
  }

  if (suffix) {
    tokens.push({ key: 'sufgap', char: ' ' });
    for (let i = 0; i < suffix.length; i++) {
      tokens.push({ key: `suf${i}`, char: suffix[i] });
    }
  }

  return tokens;
};

export type Metrics = {
  /** Advance width per character at BASE_FONT_SIZE. */
  widths: Record<string, number>;
  /** Widest digit — used as the common advance when rendering tabular figures. */
  digitWidth: number;
  capHeight: number;
};

/** Digits, separators and every currency mark a quote can be prefixed with. */
const MEASURED = '0123456789.,$₺¥';

export const measureFont = (font: SkFont, extra = ''): Metrics => {
  // Any further prefix the caller draws is measured too; an unmeasured glyph
  // would get a zero advance and land on top of the first digit.
  const chars = Array.from(new Set(MEASURED + extra)).join('');
  const ids = font.getGlyphIDs(chars);
  const advances = font.getGlyphWidths(ids);

  const widths: Record<string, number> = {};
  for (let i = 0; i < chars.length; i++) {
    widths[chars[i]] = advances[i];
  }

  let digitWidth = 0;
  for (let d = 0; d <= 9; d++) {
    digitWidth = Math.max(digitWidth, widths[String(d)]);
  }

  return { widths, digitWidth, capHeight: Math.abs(font.measureText('0').height) };
};

export type Placement = {
  /** Identity used for mount/unmount. Includes the glyph so that a slot whose
   *  character is replaced wholesale (e.g. pressing MAX) cross-fades. */
  id: string;
  key: string;
  char: string;
  /** Advance box width at BASE_FONT_SIZE. */
  advance: number;
  /** Horizontal nudge that centres a narrow glyph inside a tabular advance box. */
  inset: number;
};

const isDigit = (c: string) => {
  'worklet';
  return c >= '0' && c <= '9';
};

export const place = (tokens: Token[], metrics: Metrics, tabular: boolean): Placement[] => {
  'worklet';
  return tokens.map((token) => {
    const glyphWidth = metrics.widths[token.char] ?? 0;
    const advance = tabular && isDigit(token.char) ? metrics.digitWidth : glyphWidth;
    return {
      id: `${token.key}|${token.char}`,
      key: token.key,
      char: token.char,
      advance,
      inset: (advance - glyphWidth) / 2,
    };
  });
};

export type Solved = {
  /** Left edge of each advance box, in canvas coordinates. */
  xs: number[];
  /** Baseline, in canvas coordinates. */
  baseline: number;
  /** 0..1 multiplier applied to BASE_FONT_SIZE. */
  fontScale: number;
  left: number;
  width: number;
};

export type Align = 'center' | 'left';

/** Places the run in `maxWidth` and shrinks it just enough to fit. */
export const solve = (
  placements: Placement[],
  metrics: Metrics,
  maxWidth: number,
  centerX: number,
  centerY: number,
  align: Align = 'center',
): Solved => {
  'worklet';
  let raw = 0;
  for (const p of placements) raw += p.advance;

  const fontScale = raw > 0 ? Math.min(1, maxWidth / raw) : 1;
  const width = raw * fontScale;
  // A left-aligned run pins to the left edge of the box it was given, which is
  // `maxWidth` wide and centred on `centerX`.
  const left = align === 'left' ? centerX - maxWidth / 2 : centerX - width / 2;

  const xs: number[] = [];
  let cursor = left;
  for (const p of placements) {
    xs.push(cursor);
    cursor += p.advance * fontScale;
  }

  // Keep the optical centre of the digits pinned while the size changes.
  const baseline = centerY + (metrics.capHeight * fontScale) / 2;

  return { xs, baseline, fontScale, left, width };
};

/**
 * Where the new run *would* sit if it were still laid out at the previous size
 * and left edge. Glyphs that just appeared spawn here, so a freshly typed digit
 * lands exactly where the old run ended and then travels left with everything
 * else as the run re-centres.
 */
export const solveAnchored = (
  placements: Placement[],
  metrics: Metrics,
  fontScale: number,
  left: number,
  centerY: number,
): Omit<Solved, 'width' | 'left'> => {
  'worklet';
  const xs: number[] = [];
  let cursor = left;
  for (const p of placements) {
    xs.push(cursor);
    cursor += p.advance * fontScale;
  }
  return { xs, fontScale, baseline: centerY + (metrics.capHeight * fontScale) / 2 };
};
