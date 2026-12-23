import { Blur, Canvas, Circle, Group, Path, Rect, Skia, Vertices } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { theme } from '../theme';

/**
 * Width of the coloured band that sits under the line. It is wide on purpose —
 * once blurred it should read as light coming off the chart, not as a second
 * thicker line following it.
 */
const GLOW_WIDTH = 120;
const GLOW_BLUR = 38;
const GLOW_OPACITY = 0.4;
/**
 * Slack around the plot for the blur to fall off into. Without it the band stops
 * dead at the canvas edge and leaves a straight seam across the chart.
 */
const BLEED = 70;
/**
 * The glow tracks a heavily smoothed copy of the series. Following every tick
 * would make it as ragged as the line itself, and the shape would be lost.
 */
const GLOW_STATIONS = 15;

const LINE_WIDTH = 1.8;
const DOT_RADIUS = 4.5;
const CROSSHAIR_WIDTH = 1;
/** Same strength as the scrub's time label, so hair and label read as one. */
const CROSSHAIR_COLOR = theme.creamDim;
/** Strip at the top of the chart the time label occupies; the hair starts under it. */
export const LABEL_ZONE = 34;
/** Gap left at the bottom so the hair stops short of the range selector. */
const CROSSHAIR_FOOT = 12;
/** Room kept above and below the line so it never touches the plot edges. */
const PAD_TOP = 26;
const PAD_BOTTOM = 30;
/**
 * Room for the live marker and its pulse to sit clear of the right edge. The
 * scrub needs it too — the crosshair must stop where the line does.
 */
export const PAD_RIGHT = 24;
/**
 * The glow runs past both edges of the canvas. It is the light behind the chart,
 * not a shape in its own right, so it should be cut off by the screen rather
 * than tail away before it.
 */
const GLOW_OVERHANG = 40;

const parseHex = (hex: string) => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

const PALETTE_UP = theme.chartGlow.map(parseHex);
const PALETTE_DOWN = theme.chartGlowDown.map(parseHex);

/** Colour at `t` (0..1) along a palette. */
const sample = (palette: number[][], t: number) => {
  const span = (palette.length - 1) * Math.min(1, Math.max(0, t));
  const i = Math.min(palette.length - 2, Math.floor(span));
  const f = span - i;
  const a = palette[i];
  const b = palette[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
};

type Point = { x: number; y: number };

/** `across` is the horizontal room the run gets; the glow uses more than the line. */
const project = (values: number[], across: number, height: number): Point[] => {
  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const span = max - min || 1;
  const plot = height - PAD_TOP - PAD_BOTTOM;

  return values.map((v, i) => ({
    x: (i / (values.length - 1)) * across,
    y: PAD_TOP + (1 - (v - min) / span) * plot,
  }));
};

/** Bucket-averaged copy of the line, used as the spine of the glow. */
const smooth = (points: Point[], stations: number): Point[] => {
  const out: Point[] = [];
  for (let s = 0; s < stations; s++) {
    const from = Math.floor((s / stations) * points.length);
    const to = Math.max(from + 1, Math.floor(((s + 1) / stations) * points.length));
    let x = 0;
    let y = 0;
    for (let i = from; i < to; i++) {
      x += points[i].x;
      y += points[i].y;
    }
    out.push({ x: x / (to - from), y: y / (to - from) });
  }
  return out;
};

const buildLine = (points: Point[]) => {
  const line = Skia.PathBuilder.Make();
  line.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) line.lineTo(points[i].x, points[i].y);
  return line.build();
};

/**
 * A ribbon two vertices wide laid along the smoothed spine, coloured from the
 * palette as it travels. The alpha lives on the vertices so the band softens at
 * its edges before the blur ever touches it.
 */
const buildGlow = (spine: Point[], palette: number[][]) => {
  const vertices: Point[] = [];
  const colors: Float32Array[] = [];
  const half = GLOW_WIDTH / 2;

  for (let i = 0; i < spine.length; i++) {
    // Central difference, so the band stays square to the curve rather than to
    // whichever segment happens to come next.
    const before = spine[i > 0 ? i - 1 : i];
    const after = spine[i < spine.length - 1 ? i + 1 : i];
    let dx = after.x - before.x;
    let dy = after.y - before.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= d;
    dy /= d;

    const t = i / (spine.length - 1);
    const [r, g, b] = sample(palette, t);
    const c = new Float32Array([r, g, b, GLOW_OPACITY]);

    vertices.push({ x: spine[i].x - dy * half, y: spine[i].y + dx * half });
    vertices.push({ x: spine[i].x + dy * half, y: spine[i].y - dx * half });
    colors.push(c, c);
  }

  return { vertices, colors };
};

/**
 * The live marker. At rest `pulse` sits at 1; a tick drops it to 0 and lets it
 * ease back, which throws a ring outwards and gives the dot a brief swell.
 */
const Marker = ({ x, y, pulse }: { x: number; y: number; pulse: SharedValue<number> }) => {
  const ringRadius = useDerivedValue(() => DOT_RADIUS * (1 + 3.4 * pulse.value));
  const ringOpacity = useDerivedValue(() => 0.5 * (1 - pulse.value));
  const dotRadius = useDerivedValue(() => DOT_RADIUS * (1 + 0.45 * (1 - pulse.value)));

  return (
    <Group>
      <Circle cx={x} cy={y} r={ringRadius} color={theme.cream} opacity={ringOpacity} />
      {/* Halo first, then the solid head, so the marker reads as lit. */}
      <Group>
        <Blur blur={6} />
        <Circle cx={x} cy={y} r={DOT_RADIUS * 1.7} color={theme.cream} opacity={0.5} />
      </Group>
      <Circle cx={x} cy={y} r={dotRadius} color={theme.cream} />
    </Group>
  );
};

/**
 * The hair spans the plot but stops short of the top, leaving the strip where
 * the time label sits clear. It is drawn as a rect rather than a stroked line so
 * its width doesn't depend on the device's pixel ratio.
 */
const Crosshair = ({
  x,
  opacity,
  height,
}: {
  x: SharedValue<number>;
  opacity: SharedValue<number>;
  height: number;
}) => {
  const left = useDerivedValue(() => x.value - CROSSHAIR_WIDTH / 2);
  return (
    <Rect
      x={left}
      y={BLEED + LABEL_ZONE}
      width={CROSSHAIR_WIDTH}
      height={height - LABEL_ZONE - CROSSHAIR_FOOT}
      color={CROSSHAIR_COLOR}
      opacity={opacity}
    />
  );
};

export type PriceChartProps = {
  values: number[];
  width: number;
  height: number;
  /** Crosshair position in chart coordinates, and how far it has faded in. */
  scrubX?: SharedValue<number>;
  scrubOpacity?: SharedValue<number>;
  /** 1 at rest; drop it to 0 to ping the live marker. */
  pulse?: SharedValue<number>;
  /** The range finished below where it opened, so the glow turns red. */
  losing?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const PriceChart = ({
  values,
  width,
  height,
  scrubX,
  scrubOpacity,
  pulse,
  losing = false,
  style,
}: PriceChartProps) => {
  const chart = useMemo(() => {
    if (width <= 0 || values.length < 2) return null;
    // Everything is drawn `BLEED` lower on an oversized canvas, so the plot ends
    // up where the layout expects it while the glow keeps room on all sides.
    const points = project(values, width - PAD_RIGHT, height).map((p) => ({
      x: p.x,
      y: p.y + BLEED,
    }));

    // The glow keeps the line's shape but is laid out across the full width and
    // pushed past both edges, so it reaches the corners.
    const spine = smooth(
      project(values, width, height).map((p) => ({ x: p.x, y: p.y + BLEED })),
      GLOW_STATIONS,
    );
    spine[0] = { x: -GLOW_OVERHANG, y: spine[0].y };
    spine[spine.length - 1] = { x: width + GLOW_OVERHANG, y: spine[spine.length - 1].y };

    return {
      line: buildLine(points),
      glow: buildGlow(spine, losing ? PALETTE_DOWN : PALETTE_UP),
      end: points[points.length - 1],
    };
  }, [values, width, height, losing]);

  if (!chart) return <View style={[{ width, height }, style]} />;

  return (
    <View style={[{ width, height }, style]} pointerEvents="none">
      <Canvas style={[styles.canvas, { width, height: height + BLEED * 2 }]}>
        <Group>
          <Blur blur={GLOW_BLUR} />
          <Vertices
            vertices={chart.glow.vertices}
            // Skia's colour processing hands premade Float32Array components
            // straight through; the declared `string[]` is the narrower case.
            colors={chart.glow.colors as unknown as string[]}
            mode="triangleStrip"
          />
        </Group>

        <Path
          path={chart.line}
          color={theme.cream}
          style="stroke"
          strokeWidth={LINE_WIDTH}
          strokeCap="round"
          strokeJoin="round"
        />

        {pulse ? <Marker x={chart.end.x} y={chart.end.y} pulse={pulse} /> : null}

        {scrubX && scrubOpacity ? (
          <Crosshair x={scrubX} opacity={scrubOpacity} height={height} />
        ) : null}
      </Canvas>
    </View>
  );
};

const styles = StyleSheet.create({
  canvas: { position: 'absolute', left: 0, top: -BLEED },
});
