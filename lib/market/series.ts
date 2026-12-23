import type { Asset, RangeId } from './assets';

/** Small deterministic PRNG, so a chart is identical on every launch. */
export const mulberry32 = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type Series = {
  values: number[];
  open: number;
  close: number;
  change: number;
  changePercent: number;
};

/**
 * A run of prices: a trend with fine tick noise on top, plus the odd larger
 * jump, then a geometric correction that pins open and close to the requested
 * figures while leaving every wiggle in between untouched.
 */
export const buildSeries = ({
  seed = 7,
  count = 190,
  open,
  changePercent,
  drift = 0.0004,
  noise = 0.0022,
}: {
  seed?: number;
  count?: number;
  open: number;
  changePercent: number;
  drift?: number;
  noise?: number;
}): Series => {
  const random = mulberry32(seed);
  const values: number[] = [];

  let price = open;
  let momentum = 0;
  const direction = changePercent >= 0 ? 1 : -1;

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const trend = direction * drift * (0.35 + 1.9 * t * t);
    momentum = momentum * 0.72 + (random() - 0.5) * noise;
    const shock = random() > 0.955 ? (random() - 0.42) * noise * 9 : 0;
    price *= 1 + trend + momentum + shock;
    values.push(price);
  }

  const target = open * (1 + changePercent / 100);
  const correction = target / values[values.length - 1];
  const adjusted = values.map((v, i) => v * Math.pow(correction, i / (count - 1)));

  const close = adjusted[adjusted.length - 1];
  return {
    values: adjusted,
    open,
    close,
    change: close - open,
    changePercent: ((close - open) / open) * 100,
  };
};

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export type RangeSpec = {
  id: RangeId;
  /** Turkish label for the range buttons. */
  label: string;
  /** Follows the change in the header: "+$85.11 (4.53%) Bugün". */
  period: string;
  spanMs: number;
  count: number;
  /** Noise multiplier: longer ranges get more so five years is not a smooth slide. */
  noiseScale: number;
};

export const RANGES: RangeSpec[] = [
  { id: 'LIVE', label: 'Canlı', period: 'Son 1 saat', spanMs: HOUR, count: 120, noiseScale: 0.4 },
  { id: '1D', label: '1G', period: 'Bugün', spanMs: DAY, count: 190, noiseScale: 1 },
  { id: '1W', label: '1H', period: 'Son 1 hafta', spanMs: 7 * DAY, count: 190, noiseScale: 1.45 },
  { id: '1M', label: '1A', period: 'Son 1 ay', spanMs: 30 * DAY, count: 200, noiseScale: 1.9 },
  { id: '3M', label: '3A', period: 'Son 3 ay', spanMs: 90 * DAY, count: 200, noiseScale: 2.35 },
  { id: '1Y', label: '1Y', period: 'Son 1 yıl', spanMs: 365 * DAY, count: 220, noiseScale: 2.7 },
  { id: '5Y', label: '5Y', period: 'Son 5 yıl', spanMs: 5 * 365 * DAY, count: 240, noiseScale: 5 },
];

export const getRange = (id: RangeId) => RANGES.find((r) => r.id === id) ?? RANGES[1];

/** Stable per-asset seed so each asset's chart has its own shape. */
const seedFor = (asset: Asset, range: RangeId) => {
  let h = 2166136261;
  const key = `${asset.id}:${range}`;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return h >>> 0;
};

/**
 * Builds an asset's series for a range, pinned so it finishes on `close`
 * (defaults to the catalogue price).
 */
export const buildAssetSeries = (asset: Asset, range: RangeId, close = asset.price): Series => {
  const spec = getRange(range);
  const changePercent = asset.changes[range];
  // Noise is relative to the asset's own volatility so FX lines look like FX.
  const noise = Math.max(asset.volatility * 2.4, 0.0003) * spec.noiseScale;
  return buildSeries({
    seed: seedFor(asset, range),
    count: spec.count,
    open: close / (1 + changePercent / 100),
    changePercent,
    noise,
    drift: noise * 0.18,
  });
};

/** A compact 1D series for list sparklines. */
export const sparkline = (asset: Asset, points = 48) => {
  const full = buildAssetSeries(asset, '1D');
  const step = (full.values.length - 1) / (points - 1);
  return Array.from({ length: points }, (_, i) => full.values[Math.round(i * step)]);
};

/**
 * Nudges a live price. Mean-zero, mostly small moves with the odd larger one,
 * pulled gently back to `anchor` so minutes of ticking do not walk far away.
 */
export const nextTick = (
  price: number,
  anchor: number,
  volatility: number,
  random: () => number = Math.random,
) => {
  const magnitude = random() > 0.86 ? volatility * 4 : volatility * 0.6;
  const jitter = (random() - 0.5) * price * magnitude * 2;
  const pull = (anchor - price) * 0.02;
  return Math.max(price * 0.0001, price + jitter + pull);
};
