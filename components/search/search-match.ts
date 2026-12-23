import { ASSETS, ASSET_CLASS_LABEL, type Asset, type AssetClass } from '@/lib/market/assets';

/**
 * Turkish-aware asset search. Case, Turkish letters and punctuation are folded
 * away, so "altin" finds "Altın", "eurusd" and "eur/usd" find EUR/USD, and
 * "dolar" finds every pair named "… / Dolar". Pure functions, no Intl needed.
 */

export type SearchFilter = AssetClass | 'all';

export const CLASS_ORDER: AssetClass[] = ['crypto', 'commodity', 'forex'];

const FOLD: Record<string, string> = {
  İ: 'i',
  I: 'i',
  ı: 'i',
  Ş: 's',
  ş: 's',
  Ğ: 'g',
  ğ: 'g',
  Ü: 'u',
  ü: 'u',
  Ö: 'o',
  ö: 'o',
  Ç: 'c',
  ç: 'c',
  Â: 'a',
  â: 'a',
  Î: 'i',
  î: 'i',
  Û: 'u',
  û: 'u',
};

/** "ALTIN", "Altın" and "altin" all become "altin". */
export const fold = (s: string) => {
  let out = '';
  for (const ch of s) out += FOLD[ch] ?? ch;
  // A lone combining dot is what a non-Turkish lowercasing leaves of "İ".
  return out.toLowerCase().replace(/\u0307/g, '');
};

/** Words of a folded string, punctuation dropped: "euro / dolar" → ["euro", "dolar"]. */
const words = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);

/** A folded string without punctuation or spaces: "EUR/USD" → "eurusd". */
const compact = (s: string) => fold(s).replace(/[^a-z0-9]/g, '');

/** Search tokens of a query. Empty when the query has nothing searchable in it. */
export const queryTokens = (query: string) =>
  fold(query)
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);

/** Extra words people type for an asset (English names, everyday Turkish). */
const ALIASES: Record<string, string[]> = {
  btc: ['xbt'],
  eth: ['ether'],
  xau: ['gold'],
  'gram-altin': ['gold', 'tl'],
  xag: ['silver'],
  brent: ['oil', 'crude'],
  eurusd: ['avro'],
  usdtry: ['tl', 'lira'],
  gbpusd: ['pound', 'sterling'],
  usdjpy: ['yen'],
};

/** Words that name a whole class, on top of its label ("Emtia", "Döviz", "Kripto"). */
const CLASS_TERMS: Record<AssetClass, string[]> = {
  crypto: ['kripto', 'crypto', 'coin'],
  commodity: ['emtia', 'commodity', 'maden', 'metal'],
  forex: ['doviz', 'forex', 'fx', 'kur', 'parite'],
};

type Index = {
  asset: Asset;
  symbol: string;
  symbolParts: string[];
  name: string;
  nameWords: string[];
  classTerms: string[];
  aliases: string[];
};

const INDEX: Index[] = ASSETS.map((asset) => ({
  asset,
  symbol: compact(asset.symbol),
  symbolParts: words(asset.symbol),
  name: compact(asset.name),
  nameWords: words(asset.name),
  classTerms: [compact(ASSET_CLASS_LABEL[asset.assetClass]), ...CLASS_TERMS[asset.assetClass]],
  aliases: ALIASES[asset.id] ?? [],
}));

/** How well one token matches an asset; 0 means it doesn't. */
const tokenScore = (entry: Index, token: string) => {
  if (entry.symbol === token) return 100;
  if (entry.symbol.startsWith(token)) return 80;
  if (entry.nameWords.some((w) => w.startsWith(token))) return 60;
  if (entry.symbolParts.some((w) => w.startsWith(token))) return 60;
  if (entry.name.includes(token) || entry.symbol.includes(token)) return 40;
  if (entry.classTerms.some((w) => w.startsWith(token))) return 30;
  if (entry.aliases.some((w) => w.startsWith(token))) return 25;
  return 0;
};

/** Every token has to match somewhere, so "altın gram" narrows to Gram Altın. */
const assetScore = (entry: Index, tokens: string[]) => {
  let total = 0;
  for (const token of tokens) {
    const s = tokenScore(entry, token);
    if (s === 0) return 0;
    total += s;
  }
  return total;
};

export type ResultGroup = { assetClass: AssetClass; label: string; assets: Asset[] };

export type SearchOutcome = {
  /** False when the query is empty or only punctuation. */
  hasQuery: boolean;
  /** Matches inside the active filter, grouped by class, best group first. */
  groups: ResultGroup[];
  count: number;
  /** Matches the active class filter hides — so "no results" can say why. */
  outside: number;
};

export const searchAssets = (query: string, filter: SearchFilter): SearchOutcome => {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return { hasQuery: false, groups: [], count: 0, outside: 0 };

  const scored = INDEX.map((entry) => ({ entry, score: assetScore(entry, tokens) })).filter(
    (s) => s.score > 0,
  );
  const inside = scored.filter((s) => filter === 'all' || s.entry.asset.assetClass === filter);

  const groups = CLASS_ORDER.map((assetClass) => {
    const hits = inside
      .filter((s) => s.entry.asset.assetClass === assetClass)
      .sort((a, b) => b.score - a.score);
    return { assetClass, best: hits[0]?.score ?? 0, hits };
  })
    .filter((g) => g.hits.length > 0)
    // Stable sort: equal groups keep the Kripto → Emtia → Döviz order.
    .sort((a, b) => b.best - a.best)
    .map((g) => ({
      assetClass: g.assetClass,
      label: ASSET_CLASS_LABEL[g.assetClass],
      assets: g.hits.map((h) => h.entry.asset),
    }));

  return {
    hasQuery: true,
    groups,
    count: inside.length,
    outside: scored.length - inside.length,
  };
};
