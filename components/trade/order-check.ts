import type { OrderSide } from '@/lib/account';
import type { Asset } from '@/lib/market/assets';
import { grouped, usd } from '@/lib/market/format';

import type { PadKey } from './trade-keypad';
import { floorTo, formatQty, minQuantity, quantityDecimals, toInputString } from './quantity';

/**
 * Pure rules for the trade ticket: keypad editing, the quantity an amount
 * turns into, and the inline validation shown before submit (FORM-04). The
 * store re-validates on execution, so a rejection can still happen (e.g. the
 * price moved during processing) and is shown honestly.
 */

export type AmountMode = 'usd' | 'units';

/** Digits allowed before the decimal point, so the display stays readable. */
const MAX_INT_DIGITS = 9;

/** USD is typed in cents; units with the asset's own precision. */
export const modeDecimals = (mode: AmountMode, asset: Asset) =>
  mode === 'usd' ? 2 : quantityDecimals(asset);

/** Applies a keypad press. Returns the same string when the press is a no-op. */
export const applyKey = (raw: string, key: PadKey, maxDecimals: number): string => {
  if (key === 'backspace') return raw.slice(0, -1);
  const dot = raw.indexOf('.');
  if (key === '.') {
    if (maxDecimals === 0 || dot !== -1) return raw;
    return raw === '' ? '0.' : `${raw}.`;
  }
  if (dot !== -1) {
    return raw.length - dot - 1 >= maxDecimals ? raw : raw + key;
  }
  if (raw === '0') return key === '0' ? raw : key;
  return raw.length >= MAX_INT_DIGITS ? raw : raw + key;
};

/** "1250.5" → "1,250.5" — groups the integer part, keeps what was typed after the dot. */
export const groupTyped = (raw: string) => {
  if (raw === '') return '0';
  const [int, frac] = raw.split('.');
  const head = grouped(Number(int || '0'), 0);
  return frac === undefined ? head : `${head}.${frac}`;
};

export type TicketInput = {
  raw: string;
  mode: AmountMode;
  side: OrderSide;
  asset: Asset;
  /** Live USD value of one unit. */
  unitUsd: number;
  cashUsd: number;
  /** Quantity currently held. */
  held: number;
  /** "Tümü" was used and nothing typed since: order the exact maximum. */
  maxIntent: boolean;
};

export type TicketCheck = {
  /** The number typed, in the current mode. */
  amount: number;
  /** What would be ordered right now. */
  quantity: number;
  valueUsd: number;
  error: string | null;
  ready: boolean;
};

/** Largest quantity the side allows right now. */
export const maxQuantity = ({ side, asset, unitUsd, cashUsd, held }: TicketInput) =>
  side === 'sell' ? held : unitUsd > 0 ? floorTo(cashUsd / unitUsd, quantityDecimals(asset)) : 0;

/** The quantity an amount converts to, floored to the asset's precision. */
export const quantityFor = (input: TicketInput) => {
  if (input.maxIntent) return maxQuantity(input);
  const amount = Number(input.raw) || 0;
  const decimals = quantityDecimals(input.asset);
  if (input.mode === 'units') return floorTo(amount, decimals);
  return input.unitUsd > 0 ? floorTo(amount / input.unitUsd, decimals) : 0;
};

export const checkTicket = (input: TicketInput): TicketCheck => {
  const { asset, side, held, cashUsd, unitUsd } = input;
  const amount = Number(input.raw) || 0;
  const quantity = quantityFor(input);
  const valueUsd = quantity * unitUsd;
  const result = (error: string | null): TicketCheck => ({
    amount,
    quantity,
    valueUsd,
    error,
    ready: error === null && quantity > 0,
  });

  if (side === 'sell' && held <= 0) {
    return result(`Portföyünde ${asset.name} yok. Satmak için önce alış yapmalısın.`);
  }
  if (amount <= 0 && !input.maxIntent) return result(null);
  if (quantity <= 0) {
    const min = minQuantity(asset);
    return result(
      side === 'buy' && cashUsd < min * unitUsd
        ? `Demo bakiyen en küçük miktara (${formatQty(min, asset)}) yetmiyor.`
        : `Tutar çok küçük. En az ${formatQty(min, asset)} (≈ ${usd(min * unitUsd)}) girmelisin.`,
    );
  }
  if (side === 'buy' && valueUsd > cashUsd + 1e-9) {
    return result(`Demo bakiyen yetersiz. Kullanılabilir: ${usd(cashUsd)}.`);
  }
  if (side === 'sell' && quantity > held + 1e-12) {
    return result(`Elindeki miktar: ${formatQty(held, asset)}. Daha az gir ya da Tümü'ne dokun.`);
  }
  return result(null);
};

/** The field text for the maximum in a given mode. */
export const maxInputFor = (input: TicketInput, mode: AmountMode) => {
  const q = maxQuantity(input);
  return mode === 'units'
    ? toInputString(q, quantityDecimals(input.asset))
    : toInputString(q * input.unitUsd, 2);
};

/** Re-expresses the typed amount in the other mode when the unit toggle flips. */
export const convertInput = (input: TicketInput, to: AmountMode) => {
  if (input.maxIntent) return maxInputFor(input, to);
  const amount = Number(input.raw) || 0;
  if (amount <= 0 || input.unitUsd <= 0) return '';
  const value = to === 'units' ? amount / input.unitUsd : amount * input.unitUsd;
  const text = toInputString(value, modeDecimals(to, input.asset));
  return Number(text) > 0 ? text : '';
};
