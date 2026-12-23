import * as Haptics from 'expo-haptics';

/**
 * A light selection tick for range changes, scrub start and watchlist toggles.
 * Haptics are a courtesy: a device without a Taptic Engine simply stays quiet,
 * so a failure here is deliberately not surfaced.
 */
export const selectionTick = () => {
  Haptics.selectionAsync().catch(() => undefined);
};
