/**
 * The demo's market catalogue: one model for crypto, commodities and FX pairs.
 *
 * Every figure here is illustrative demo data, not a live quote. Screens that
 * show prices must say so (see `DEMO_NOTICE`), so the app never presents a
 * made-up number as a real market price.
 */

export type AssetClass = 'crypto' | 'commodity' | 'forex';

export type RangeId = 'LIVE' | '1D' | '1W' | '1M' | '3M' | '1Y' | '5Y';

export type Stat = { label: string; value: string };

export type Asset = {
  id: string;
  /** Short code shown on cards and rows: "ETH", "XAU/USD", "EUR/USD". */
  symbol: string;
  /** Turkish display name: "Ethereum", "Altın (ons)", "Euro / Dolar". */
  name: string;
  assetClass: AssetClass;
  /** Last demo quote, in `quote` units. */
  price: number;
  /** Fraction digits the quote is shown with: 2 for ETH, 5 for EUR/USD. */
  decimals: number;
  /** What the price is denominated in. `$` is prefixed; others are suffixed. */
  quote: 'USD' | 'TRY' | 'JPY';
  /** Change over each range, as a percentage. Drives the chart and the header. */
  changes: Record<RangeId, number>;
  /** Base volatility of the simulated feed, as a fraction of price per tick. */
  volatility: number;
  /** Mark colour behind the SF Symbol. */
  tint: string;
  /** SF Symbol shown in the asset's mark. */
  symbolName: string;
  /** Material Symbol fallback for Android. */
  materialName: string;
  /** Short Turkish description for the detail page. */
  about: string;
  stats: Stat[];
};

export const ASSET_CLASS_LABEL: Record<AssetClass, string> = {
  crypto: 'Kripto',
  commodity: 'Emtia',
  forex: 'Döviz',
};

export const DEMO_NOTICE = 'Demo veri — gerçek piyasa fiyatı değildir';

const changes = (
  live: number,
  d1: number,
  w1: number,
  m1: number,
  m3: number,
  y1: number,
  y5: number,
): Record<RangeId, number> => ({
  LIVE: live,
  '1D': d1,
  '1W': w1,
  '1M': m1,
  '3M': m3,
  '1Y': y1,
  '5Y': y5,
});

export const ASSETS: Asset[] = [
  // ── Kripto ──────────────────────────────────────────────────────────────
  {
    id: 'btc',
    symbol: 'BTC',
    name: 'Bitcoin',
    assetClass: 'crypto',
    price: 97412.55,
    decimals: 2,
    quote: 'USD',
    changes: changes(0.41, 2.18, 6.94, 11.37, 18.02, 64.5, 412.3),
    volatility: 0.0006,
    tint: '#F2A33A',
    symbolName: 'bitcoinsign',
    materialName: 'currency_bitcoin',
    about:
      'İlk ve en büyük kripto para. Arzı 21 milyon adetle sınırlıdır; fiyatı 7/24 işlem görür.',
    stats: [
      { label: 'Piyasa değeri', value: '$1.93T' },
      { label: '24s hacim', value: '$38.6B' },
      { label: 'Dolaşımdaki arz', value: '19.8M BTC' },
      { label: 'Tüm zamanların zirvesi', value: '$108,135.00' },
    ],
  },
  {
    id: 'eth',
    symbol: 'ETH',
    name: 'Ethereum',
    assetClass: 'crypto',
    price: 1964.4,
    decimals: 2,
    quote: 'USD',
    changes: changes(0.62, 4.53, 5.66, 24.19, -14.73, -47.52, -10.33),
    volatility: 0.0009,
    tint: '#6E80E5',
    symbolName: 'diamond.fill',
    materialName: 'diamond',
    about:
      'Akıllı sözleşme platformu Ethereum ağının yerel varlığı. İşlem ücretleri ETH ile ödenir.',
    stats: [
      { label: 'Piyasa değeri', value: '$235.63B' },
      { label: '24s hacim', value: '$18.42B' },
      { label: 'Dolaşımdaki arz', value: '120.68M ETH' },
      { label: 'Seyreltilmiş değer', value: '$235.63B' },
    ],
  },
  {
    id: 'sol',
    symbol: 'SOL',
    name: 'Solana',
    assetClass: 'crypto',
    price: 182.37,
    decimals: 2,
    quote: 'USD',
    changes: changes(-0.35, -3.12, 8.45, 15.2, 32.8, 88.1, 1240.5),
    volatility: 0.0012,
    tint: '#9F6BF0',
    symbolName: 'sun.max.fill',
    materialName: 'wb_sunny',
    about: 'Yüksek işlem hızı hedefleyen bir blokzincir ağının yerel varlığı.',
    stats: [
      { label: 'Piyasa değeri', value: '$86.9B' },
      { label: '24s hacim', value: '$4.1B' },
      { label: 'Dolaşımdaki arz', value: '476.4M SOL' },
      { label: 'Tüm zamanların zirvesi', value: '$263.21' },
    ],
  },
  {
    id: 'xrp',
    symbol: 'XRP',
    name: 'XRP',
    assetClass: 'crypto',
    price: 2.3418,
    decimals: 4,
    quote: 'USD',
    changes: changes(0.12, 1.07, -4.38, 9.66, 41.2, 302.4, 610.9),
    volatility: 0.0011,
    tint: '#5AB7E0',
    symbolName: 'drop.fill',
    materialName: 'water_drop',
    about: 'Sınır ötesi ödemeler için tasarlanmış bir ağın dijital varlığı.',
    stats: [
      { label: 'Piyasa değeri', value: '$134.7B' },
      { label: '24s hacim', value: '$6.8B' },
      { label: 'Dolaşımdaki arz', value: '57.5B XRP' },
      { label: 'Tüm zamanların zirvesi', value: '$3.40' },
    ],
  },

  // ── Emtia ───────────────────────────────────────────────────────────────
  {
    id: 'xau',
    symbol: 'XAU/USD',
    name: 'Altın (ons)',
    assetClass: 'commodity',
    price: 2648.35,
    decimals: 2,
    quote: 'USD',
    changes: changes(0.08, 0.64, 1.92, 3.85, 7.4, 27.6, 46.2),
    volatility: 0.00025,
    tint: '#E7C35A',
    symbolName: 'circle.hexagongrid.fill',
    materialName: 'hexagon',
    about:
      'Bir troy ons (31,10 gram) altının ABD doları fiyatı. Güvenli liman varlığı olarak izlenir.',
    stats: [
      { label: 'Gün içi en yüksek', value: '$2,661.80' },
      { label: 'Gün içi en düşük', value: '$2,629.15' },
      { label: '52 hafta aralığı', value: '$1,984 – $2,790' },
      { label: 'Gram karşılığı', value: '$85.15' },
    ],
  },
  {
    id: 'gram-altin',
    symbol: 'GRAM',
    name: 'Gram Altın',
    assetClass: 'commodity',
    price: 2948.62,
    decimals: 2,
    quote: 'TRY',
    changes: changes(0.11, 0.88, 2.41, 5.12, 11.9, 49.8, 498.2),
    volatility: 0.0003,
    tint: '#D9A93F',
    symbolName: 'square.stack.3d.up.fill',
    materialName: 'stacks',
    about: 'Bir gram altının Türk lirası fiyatı; ons fiyatı ve USD/TRY kurundan türetilir.',
    stats: [
      { label: 'Alış', value: '₺2,946.10' },
      { label: 'Satış', value: '₺2,951.14' },
      { label: 'Gün içi en yüksek', value: '₺2,962.40' },
      { label: 'Gün içi en düşük', value: '₺2,931.75' },
    ],
  },
  {
    id: 'xag',
    symbol: 'XAG/USD',
    name: 'Gümüş (ons)',
    assetClass: 'commodity',
    price: 31.284,
    decimals: 3,
    quote: 'USD',
    changes: changes(-0.06, -0.92, 2.7, 6.3, 12.1, 35.4, 74.8),
    volatility: 0.0005,
    tint: '#B8C0CC',
    symbolName: 'circle.circle.fill',
    materialName: 'radio_button_checked',
    about: 'Bir troy ons gümüşün ABD doları fiyatı. Hem değerli hem endüstriyel metaldir.',
    stats: [
      { label: 'Gün içi en yüksek', value: '$31.612' },
      { label: 'Gün içi en düşük', value: '$31.105' },
      { label: '52 hafta aralığı', value: '$22.10 – $34.86' },
      { label: 'Altın/Gümüş oranı', value: '84.7' },
    ],
  },
  {
    id: 'brent',
    symbol: 'BRENT',
    name: 'Brent Petrol',
    assetClass: 'commodity',
    price: 73.42,
    decimals: 2,
    quote: 'USD',
    changes: changes(-0.14, -1.38, -3.05, -6.8, -9.4, -12.6, 58.3),
    volatility: 0.0006,
    tint: '#5C5A52',
    symbolName: 'drop.triangle.fill',
    materialName: 'oil_barrel',
    about: 'Kuzey Denizi ham petrolünün varil başına ABD doları fiyatı.',
    stats: [
      { label: 'Gün içi en yüksek', value: '$74.35' },
      { label: 'Gün içi en düşük', value: '$72.88' },
      { label: '52 hafta aralığı', value: '$68.70 – $91.22' },
      { label: 'Birim', value: 'Varil' },
    ],
  },

  // ── Döviz ───────────────────────────────────────────────────────────────
  {
    id: 'eurusd',
    symbol: 'EUR/USD',
    name: 'Euro / Dolar',
    assetClass: 'forex',
    price: 1.08425,
    decimals: 5,
    quote: 'USD',
    changes: changes(0.02, 0.21, -0.48, 1.12, 2.35, -1.8, -9.6),
    volatility: 0.00012,
    tint: '#4F7BE8',
    symbolName: 'eurosign',
    materialName: 'euro',
    about: 'Dünyanın en çok işlem gören döviz çifti: 1 euronun ABD doları karşılığı.',
    stats: [
      { label: 'Alış', value: '1.08418' },
      { label: 'Satış', value: '1.08432' },
      { label: 'Makas', value: '1.4 pip' },
      { label: 'Gün içi aralık', value: '1.08190 – 1.08611' },
    ],
  },
  {
    id: 'usdtry',
    symbol: 'USD/TRY',
    name: 'Dolar / Türk Lirası',
    assetClass: 'forex',
    price: 34.6215,
    decimals: 4,
    quote: 'TRY',
    changes: changes(0.01, 0.09, 0.42, 1.6, 4.9, 19.8, 410.6),
    volatility: 0.00008,
    tint: '#E25B5B',
    symbolName: 'turkishlirasign',
    materialName: 'currency_lira',
    about: '1 ABD dolarının Türk lirası karşılığı.',
    stats: [
      { label: 'Alış', value: '34.6142' },
      { label: 'Satış', value: '34.6288' },
      { label: 'Makas', value: '146 pip' },
      { label: 'Gün içi aralık', value: '34.5810 – 34.6533' },
    ],
  },
  {
    id: 'gbpusd',
    symbol: 'GBP/USD',
    name: 'Sterlin / Dolar',
    assetClass: 'forex',
    price: 1.26914,
    decimals: 5,
    quote: 'USD',
    changes: changes(-0.03, -0.34, 0.66, -0.9, 1.4, 0.7, -8.2),
    volatility: 0.00014,
    tint: '#7A6FE0',
    symbolName: 'sterlingsign',
    materialName: 'currency_pound',
    about: '1 İngiliz sterlininin ABD doları karşılığı.',
    stats: [
      { label: 'Alış', value: '1.26905' },
      { label: 'Satış', value: '1.26923' },
      { label: 'Makas', value: '1.8 pip' },
      { label: 'Gün içi aralık', value: '1.26650 – 1.27240' },
    ],
  },
  {
    id: 'usdjpy',
    symbol: 'USD/JPY',
    name: 'Dolar / Japon Yeni',
    assetClass: 'forex',
    price: 151.482,
    decimals: 3,
    quote: 'JPY',
    changes: changes(0.04, 0.38, 1.24, -2.1, 3.6, 6.9, 44.1),
    volatility: 0.00015,
    tint: '#E0607E',
    symbolName: 'yensign',
    materialName: 'currency_yen',
    about: '1 ABD dolarının Japon yeni karşılığı.',
    stats: [
      { label: 'Alış', value: '151.474' },
      { label: 'Satış', value: '151.490' },
      { label: 'Makas', value: '1.6 pip' },
      { label: 'Gün içi aralık', value: '150.920 – 151.880' },
    ],
  },
];

const BY_ID = new Map(ASSETS.map((a) => [a.id, a]));

export const getAsset = (id: string): Asset | undefined => BY_ID.get(id);

export const assetsByClass = (assetClass: AssetClass) =>
  ASSETS.filter((a) => a.assetClass === assetClass);
