import { colors } from '@/lib/theme';

/**
 * Legacy names used by the original components (chart, rolling digits, keypad).
 * They now map onto the semantic tokens in `lib/theme.ts`; new code should
 * import from there instead.
 */
export const theme = {
  bg: colors.background,
  cream: colors.textPrimary,
  creamDim: colors.textSecondary,
  creamFaint: colors.textTertiary,
  surface: colors.surface,
  surfaceRaised: colors.surfaceElevated,
  hairline: colors.separator,
  accent: colors.accent,
  trail: colors.accent,

  up: colors.up,
  down: colors.down,

  /** The chart's glow runs from night blue at the start of the series to brass at the live end. */
  chartGlow: ['#14213D', '#1C3A5E', '#21587A', '#2C7A7B', '#8A8F4E', '#E4B45C'],
  /** A losing range keeps the cool start and turns the warm end over to red. */
  chartGlowDown: ['#33207A', '#5A2A92', '#8C2E6E', '#C23A46', '#D8443C', '#FF5C7A'],
} as const;
