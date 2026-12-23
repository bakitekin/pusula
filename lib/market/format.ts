import type { Asset } from './assets';

/**
 * Number formatting for every screen. All of these are worklets, so the header
 * can reformat on the UI thread during a chart scrub, and they are plain
 * functions on the JS thread too.
 *
 * Market convention throughout: comma groups, dot decimals ("$1,964.40",
 * "1.08425"). `toLocaleString` is not dependable on the UI runtime, so grouping
 * is done by hand.
 */

/** "1964.4" → "1,964.40" with the given fraction digits. Sign is dropped. */
export const grouped = (n: number, decimals = 2) => {
  'worklet';
  const fixed = Math.abs(n).toFixed(decimals);
  const dot = fixed.indexOf('.');
  let head = dot === -1 ? fixed : fixed.slice(0, dot);
  const tail = dot === -1 ? '' : fixed.slice(dot);

  let out = '';
  while (head.length > 3) {
    out = `,${head.slice(-3)}${out}`;
    head = head.slice(0, -3);
  }
  return `${head}${out}${tail}`;
};

/** Prefix/suffix for an asset's quote. FX pairs are quoted bare. */
export const currencyAffix = (asset: Pick<Asset, 'assetClass' | 'quote'>) => {
  'worklet';
  if (asset.assetClass === 'forex') return { prefix: '', suffix: '' };
  if (asset.quote === 'TRY') return { prefix: '₺', suffix: '' };
  if (asset.quote === 'JPY') return { prefix: '¥', suffix: '' };
  return { prefix: '$', suffix: '' };
};

/** A full quote for display: "$1,964.40", "1.08425", "₺2,948.62". */
export const formatPrice = (
  value: number,
  asset: Pick<Asset, 'assetClass' | 'quote' | 'decimals'>,
) => {
  'worklet';
  const { prefix, suffix } = currencyAffix(asset);
  return `${value < 0 ? '-' : ''}${prefix}${grouped(value, asset.decimals)}${suffix}`;
};

/** "+4.53%" / "-2.30%" — the sign is always shown. */
export const formatPercent = (value: number) => {
  'worklet';
  return `${value < 0 ? '-' : '+'}${Math.abs(value).toFixed(2)}%`;
};

/** Absolute change with sign: "+$85.13", "-0.00231". */
export const formatChange = (
  delta: number,
  asset: Pick<Asset, 'assetClass' | 'quote' | 'decimals'>,
) => {
  'worklet';
  const { prefix, suffix } = currencyAffix(asset);
  return `${delta < 0 ? '-' : '+'}${prefix}${grouped(delta, asset.decimals)}${suffix}`;
};

/** Plain portfolio money in USD: "$12,480.22". */
export const usd = (value: number) => {
  'worklet';
  return `${value < 0 ? '-' : ''}$${grouped(value, 2)}`;
};
