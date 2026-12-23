/** Above this Dynamic Type scale, two-column grids on the page drop to one column. */
export const SINGLE_COLUMN_FONT_SCALE = 1.35;

/** Height of the chart's plot, and of the strip above it the scrub label uses. */
export const CHART_HEIGHT = 220;

/**
 * How often the header resamples the quote while a finger is on the chart. A
 * roll takes ~220 ms to land; sampling at this pace means one roll is nearly
 * done before the next starts, so a fast scrub stays legible.
 */
export const SCRUB_SAMPLE_MS = 85;

/** How long one ping of the live marker takes, and how often it fires. */
export const PULSE_MS = 750;
export const PULSE_PERIOD_MS = 2000;
