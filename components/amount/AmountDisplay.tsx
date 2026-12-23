import { Canvas, Group, rect, Text, type SkFont } from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import {
  cancelAnimation,
  Easing,
  interpolateColor,
  makeMutable,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { theme } from '../theme';
import {
  measureFont,
  place,
  solve,
  solveAnchored,
  tokenize,
  type Align,
  type Metrics,
} from './layout';

/**
 * The run is clipped to a band roughly the height of one line, expressed in cap
 * heights above and below the baseline. Characters roll in and out through its
 * edges, so the band has to be tight enough to hide them but tall enough to
 * never crop the `$`, whose ink is the tallest thing on the line.
 */
const BAND_ABOVE = 1.1;
const BAND_BELOW = 0.25;
/**
 * A unit drawn after the digits ("20 gram") can hang below the baseline, so
 * with a suffix the band reaches further down. The separators' duck goes the
 * same distance further, keeping the margin it clears the edge by.
 */
const BAND_BELOW_WITH_SUFFIX = 0.42;

/**
 * Reflow and roll share one curve: a critically damped spring at omega ~= 28
 * rad/s — it covers the travel in about 220ms and lands without a bounce.
 */
const ROLL_SPRING = { mass: 1, damping: 55, stiffness: 790 } as const;

/**
 * A separator does not glide across to its new place with the digits around it.
 * It ducks out through the bottom of the band and rises back in, so a comma that
 * moves one group along reads as a beat rather than a slide.
 *
 * Every comma in the run does this together on every reflow: one clears the
 * band's lower edge about 55ms in, spends roughly 70ms out of sight, and is back
 * in place by ~340ms.
 *
 * A fall and then a spring back, rather than one spring given a downward
 * velocity. The velocity would be the truer shape but Reanimated throws it away:
 * the comma rests at 0 and the spring targets 0, so `isTriggeredTwice` matches
 * this against the spring that just finished — same target, same default
 * duration and damping ratio — decides one animation has been triggered twice,
 * and continues the old one with its old config. `cancelAnimation` first does
 * not help, and the only ways round it are worse than the seam.
 *
 * The cost is that the turn at the bottom is a few frames slower than a single
 * spring's would be, since the fall arrives with no speed left and the spring
 * starts from rest: measured, the comma is out of sight for ~100ms rather than
 * ~75ms. Leaving and settling both land within a frame or two.
 *
 * Depths are in cap heights, so they follow the shrink-to-fit.
 */
const DIP_FALL_MS = 105;
const DIP_FALL_EASING = Easing.out(Easing.quad);
/**
 * How far below the baseline the duck reaches. The band's lower edge is about
 * 0.41 cap down, so this only just clears it — how long the comma is gone is set
 * by that margin, and is far more sensitive to it than it looks.
 */
const DIP_DEPTH = 0.47;
/** The way back up, and where a separator that has just appeared starts from. */
const DIP_RISE = { mass: 1, damping: 40, stiffness: 500 } as const;
/** The only character that ducks — the decimal point is an anchor, not a group. */
const SEPARATOR = ',';

/** How long a changed glyph stays tinted before settling back to `color`. */
const FLASH_MS = 900;

/**
 * Glyphs are drawn from a fixed pool rather than mounted per character, because
 * allocation has to happen in a worklet — a scrubbing finger changes the value
 * every frame, and going through React for that would put the whole thing back
 * on the JS thread. Sized well past the longest run the display can hold.
 */
const MAX_SLOTS = 40;
const FREE = '';
/** Occupies a slot that is rolling out, so nothing reuses it mid-flight. */
const LEAVING = '\u0000';

const SLOT_INDICES = Array.from({ length: MAX_SLOTS }, (_, i) => i);

type Slot = {
  char: SharedValue<string>;
  /** Advance box width and the nudge that centres a narrow glyph inside it. */
  advance: SharedValue<number>;
  inset: SharedValue<number>;
  /** Left edge of the advance box. */
  x: SharedValue<number>;
  baseline: SharedValue<number>;
  fontScale: SharedValue<number>;
  /** Vertical offset from the baseline, in canvas px. 0 = in place. */
  slide: SharedValue<number>;
  /** 1 right after this glyph changed, decaying to 0. */
  flash: SharedValue<number>;
  /** Which way the value moved when it last flashed: 1 up, -1 down. */
  flashSign: SharedValue<number>;
};

const createSlot = (): Slot => ({
  char: makeMutable(''),
  advance: makeMutable(0),
  inset: makeMutable(0),
  x: makeMutable(0),
  baseline: makeMutable(0),
  fontScale: makeMutable(1),
  slide: makeMutable(0),
  flash: makeMutable(0),
  flashSign: makeMutable(0),
});

const disposeSlot = (slot: Slot) => {
  cancelAnimation(slot.x);
  cancelAnimation(slot.baseline);
  cancelAnimation(slot.fontScale);
  cancelAnimation(slot.slide);
  cancelAnimation(slot.flash);
};

type GlyphProps = {
  slot: Slot;
  font: SkFont;
  color: string;
  upColor: string;
  downColor: string;
};

const Glyph = ({ slot, font, color, upColor, downColor }: GlyphProps) => {
  const transform = useDerivedValue(() => {
    const scale = slot.fontScale.value;
    return [
      { translateX: slot.x.value + slot.inset.value * scale },
      { translateY: slot.baseline.value + slot.slide.value },
      { scale },
    ];
  });

  // Both halves of a roll carry the tint — the digit leaving and the one
  // arriving — then it drains back to the resting colour.
  const tint = useDerivedValue(() => {
    const flash = slot.flash.value;
    if (flash <= 0) return color;
    const target = slot.flashSign.value >= 0 ? upColor : downColor;
    return interpolateColor(flash, [0, 1], [color, target], 'RGB');
  }, [color, upColor, downColor]);

  return (
    <Group transform={transform}>
      <Text font={font} text={slot.char} x={0} y={0} color={tint} />
    </Group>
  );
};

export type AmountDisplayProps = {
  /**
   * Raw value: "" (renders a placeholder 0), "1234", "1234.5". A shared value so
   * a caller driving it from a gesture never has to touch React.
   */
  value: SharedValue<string>;
  /** 1 up, -1 down, 0 for no tint. Read when the value changes, never depended on. */
  flashSign?: SharedValue<number>;
  font: SkFont | null;
  width: number;
  height: number;
  /** Horizontal room the run may occupy before it starts shrinking. */
  maxWidth?: number;
  color?: string;
  /**
   * Put every digit on a common advance. Off by default for typed amounts, where
   * proportional figures give short values their spread-out look; a live quote
   * should turn it on so ticking digits do not shift their neighbours.
   */
  tabular?: boolean;
  /**
   * Make grouping separators duck out through the bottom of the band and rise
   * back in on every reflow, instead of gliding to their new place with the
   * digits. Off by default: it belongs to a display being *typed* into, where
   * every keystroke is a deliberate act. A live quote would set it off on every
   * tick, which is noise rather than a beat.
   */
  dipSeparators?: boolean;
  /**
   * Currency mark drawn before the digits. Defaults to `$`; pass `₺`, `¥`, or an
   * empty string for a bare quote such as an FX pair.
   */
  prefix?: string;
  /**
   * Unit drawn after the digits, one space apart: `BTC`, `ons`, `gram`. Empty
   * by default. Its glyphs keep their slots and slide as the digits change.
   */
  suffix?: string;
  align?: Align;
  upColor?: string;
  downColor?: string;
  style?: StyleProp<ViewStyle>;
};

export const AmountDisplay = ({
  value,
  flashSign,
  font,
  width,
  height,
  maxWidth = width,
  color = theme.cream,
  tabular = false,
  dipSeparators = false,
  prefix = '$',
  suffix = '',
  align = 'center',
  upColor = theme.up,
  downColor = theme.down,
  style,
}: AmountDisplayProps) => {
  const metrics: Metrics | null = useMemo(
    // The space before a suffix is a glyph too: unmeasured, it would have no width.
    () => (font ? measureFont(font, prefix + (suffix ? ` ${suffix}` : '')) : null),
    [font, prefix, suffix],
  );
  const slots = useMemo(() => SLOT_INDICES.map(createSlot), []);

  /** Which placement id each slot is currently showing. */
  const owners = useSharedValue<string[]>(SLOT_INDICES.map(() => FREE));
  /** Size and left edge of the previous run, and its length, in one object. */
  const previous = useSharedValue<{ fontScale: number; left: number; length: number } | null>(null);

  const bandTop = useSharedValue(0);
  const bandBottom = useSharedValue(height);

  const clip = useDerivedValue(
    () => rect(0, bandTop.value, width, bandBottom.value - bandTop.value),
    [width],
  );

  useAnimatedReaction(
    () => value.value,
    (next, last) => {
      if (!metrics || next === last) return;

      const placements = place(tokenize(next, prefix, suffix), metrics, tabular);
      const bandBelow = suffix ? BAND_BELOW_WITH_SUFFIX : BAND_BELOW;
      const dipDepth = DIP_DEPTH + (bandBelow - BAND_BELOW);
      const target = solve(placements, metrics, maxWidth, width / 2, height / 2, align);

      const was = previous.value;
      const spawn = was
        ? solveAnchored(placements, metrics, was.fontScale, was.left, height / 2)
        : target;

      // Typing rolls the run up, deleting rolls it back down.
      const direction = !was || next.length >= was.length ? 1 : -1;

      const cap = metrics.capHeight * target.fontScale;
      const top = target.baseline - BAND_ABOVE * cap;
      const bottom = target.baseline + bandBelow * cap;
      // Far enough to clear the band edge the glyph is travelling through.
      const below = bottom - (target.baseline - cap);
      const above = -(target.baseline - top + bandBelow * cap);

      const enterFrom = direction === 1 ? below : above;
      const exitTo = direction === 1 ? above : below;

      if (was) {
        bandTop.value = withSpring(top, ROLL_SPRING);
        bandBottom.value = withSpring(bottom, ROLL_SPRING);
      } else {
        bandTop.value = top;
        bandBottom.value = bottom;
      }

      const sign = flashSign ? flashSign.value : 0;
      const owned = owners.value.slice();
      const claimed: boolean[] = [];
      for (let s = 0; s < MAX_SLOTS; s++) claimed.push(false);

      const flash = (slot: Slot) => {
        if (!was || sign === 0) return;
        slot.flashSign.value = sign;
        slot.flash.value = 1;
        slot.flash.value = withTiming(0, { duration: FLASH_MS });
      };

      // Glyphs already on screen keep their slot and simply travel.
      const fresh: number[] = [];
      for (let i = 0; i < placements.length; i++) {
        const at = owned.indexOf(placements[i].id);
        if (at === -1) {
          fresh.push(i);
          continue;
        }
        claimed[at] = true;
        const slot = slots[at];
        slot.x.value = withSpring(target.xs[i], ROLL_SPRING);
        slot.baseline.value = withSpring(target.baseline, ROLL_SPRING);
        slot.fontScale.value = withSpring(target.fontScale, ROLL_SPRING);
        // A separator is thrown downwards and springs back; everything else just
        // settles onto the baseline. Typing faster than the dip takes compounds
        // the throw with whatever is left of the last one, which is what gives a
        // run of keystrokes its bob instead of resetting the comma each time.
        slot.slide.value =
          dipSeparators && placements[i].char === SEPARATOR
            ? withSequence(
                withTiming(dipDepth * cap, {
                  duration: DIP_FALL_MS,
                  easing: DIP_FALL_EASING,
                }),
                withSpring(0, DIP_RISE),
              )
            : withSpring(0, ROLL_SPRING);
      }

      // Anything left over rolls out through the opposite edge of the band. It
      // keeps tracking the new font scale so it stays in proportion on the way,
      // and holds its slot until it has finished so nothing reuses it.
      for (let s = 0; s < MAX_SLOTS; s++) {
        if (claimed[s] || owned[s] === FREE || owned[s] === LEAVING) continue;
        owned[s] = LEAVING;
        const slot = slots[s];
        flash(slot);
        slot.fontScale.value = withSpring(target.fontScale, ROLL_SPRING);
        slot.baseline.value = withSpring(target.baseline, ROLL_SPRING);
        slot.slide.value = withSpring(exitTo, ROLL_SPRING, (finished) => {
          'worklet';
          if (!finished) return;
          const free = owners.value.slice();
          if (free[s] !== LEAVING) return;
          free[s] = FREE;
          owners.value = free;
          slots[s].char.value = '';
        });
      }

      // New glyphs take a free slot and spawn in the old run's coordinates.
      for (const i of fresh) {
        let s = owned.indexOf(FREE);
        if (s === -1) {
          // A finger scrubbing the chart rewrites the value every frame, so
          // glyphs can leave faster than their roll-outs finish. Cut the oldest
          // one short rather than drop a digit — at that speed the truncated
          // exit is invisible, a missing digit is not.
          s = owned.indexOf(LEAVING);
        }
        if (s === -1) break;

        const p = placements[i];
        owned[s] = p.id;
        claimed[s] = true;

        const slot = slots[s];
        // A separator that has just been inserted rises from the same depth the
        // ducking ones are passing through, rather than rolling the whole way in
        // with the digits, so a new comma and a moved one are indistinguishable —
        // they go under together and surface together.
        const ducks = dipSeparators && p.char === SEPARATOR;

        slot.char.value = p.char;
        slot.advance.value = p.advance;
        slot.inset.value = p.inset;
        slot.x.value = spawn.xs[i];
        slot.baseline.value = spawn.baseline;
        slot.fontScale.value = spawn.fontScale;
        slot.slide.value = was ? (ducks ? dipDepth * cap : enterFrom) : 0;

        if (was) {
          slot.x.value = withSpring(target.xs[i], ROLL_SPRING);
          slot.baseline.value = withSpring(target.baseline, ROLL_SPRING);
          slot.fontScale.value = withSpring(target.fontScale, ROLL_SPRING);
          slot.slide.value = withSpring(0, ducks ? DIP_RISE : ROLL_SPRING);
          flash(slot);
        }
      }

      owners.value = owned;
      previous.value = {
        fontScale: target.fontScale,
        left: target.left,
        length: next.length,
      };
    },
    [metrics, tabular, dipSeparators, prefix, suffix, align, maxWidth, width, height],
  );

  useEffect(() => () => slots.forEach(disposeSlot), [slots]);

  return (
    <View style={[{ width, height }, style]} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>
        <Group clip={clip}>
          {font
            ? slots.map((slot, i) => (
                <Glyph
                  key={i}
                  slot={slot}
                  font={font}
                  color={color}
                  upColor={upColor}
                  downColor={downColor}
                />
              ))
            : null}
        </Group>
      </Canvas>
    </View>
  );
};
