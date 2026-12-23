/**
 * Pusula design tokens. Follows MOBILE_DESIGN_RULES.md §8 (COL-01: colours by
 * role), §6 (spacing scale), §7 (type scale) and §18 (token contract).
 *
 * The app is dark-only for this demo. Screens must use these roles rather than
 * inventing their own greys and blues.
 */

export const colors = {
  background: '#0A0A0C',
  surface: '#16161A',
  surfaceElevated: '#222228',
  textPrimary: '#F4F3F7',
  /** ~0.64 alpha — still ≥ 4.5:1 on `background` for body text. */
  textSecondary: 'rgba(235, 235, 245, 0.64)',
  /** Decorative only (dividers, disabled). Never for text that must be read. */
  textTertiary: 'rgba(235, 235, 245, 0.32)',
  separator: 'rgba(235, 235, 245, 0.12)',

  /**
   * Brand accent — Pusula brass: the colour of a brass compass, and a nod to
   * gold. Kept clear of green/red so "Al" never reads as "price up".
   */
  accent: '#E4B45C',
  onAccent: '#0A0A0C',
  selection: 'rgba(228, 180, 92, 0.20)',

  /** Price movement. Always paired with a sign/caret, never colour alone (COL-04). */
  up: '#4ADE80',
  down: '#FF5C7A',
  upSoft: 'rgba(74, 222, 128, 0.14)',
  downSoft: 'rgba(255, 92, 122, 0.14)',

  success: '#4ADE80',
  warning: '#FF8A3D',
  danger: '#FF5C7A',
} as const;

export const spacing = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

export const layout = {
  /** Horizontal content inset on phones (LAY-03). */
  inset: 20,
  sectionGap: 28,
  cardPadding: 16,
} as const;

export const radius = { card: 20, compact: 12, chip: 999 } as const;

export const controls = {
  primaryButtonHeight: 50,
  minTouch: 44,
} as const;

/** Type scale (§7). Sizes in pt; screens should allow Dynamic Type to grow these. */
export const type = {
  largeTitle: { fontSize: 34, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '600' },
  headline: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 17, fontWeight: '400' },
  callout: { fontSize: 15, fontWeight: '400' },
  footnote: { fontSize: 13, fontWeight: '500' },
  metric: { fontSize: 40, fontWeight: '600' },
} as const;

export const motion = { feedbackMs: 140, stateChangeMs: 220, transitionMs: 320 } as const;

/** Category accents for charts and allocation — same saturation family (COL-02). */
export const classColors = {
  crypto: '#8E8CFF',
  // Bronze rather than gold: the brass accent marks what is tappable, so the
  // category must not share its hue.
  commodity: '#C8844F',
  forex: '#5AB7E0',
  cash: 'rgba(235, 235, 245, 0.4)',
} as const;
