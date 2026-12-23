import { matchFont } from '@shopify/react-native-skia';
import { Platform } from 'react-native';

type FontStyle = NonNullable<Parameters<typeof matchFont>[0]>;

/**
 * The family name to ask Skia's font manager for.
 *
 * `matchFont` defaults to "System", which CoreText resolves to San Francisco
 * but which names nothing in Android's font manager. The miss is silent:
 * `matchFamilyStyle` returns a null typeface, `Skia.Font` wraps it anyway, and
 * the font that comes back reports every glyph as zero wide and draws none of
 * them. That is why the rolling price and the keypad's amount came up blank on
 * Android while the chart beside them drew fine, and why the change row's
 * period landed on top of the value it is meant to be pushed clear of — its
 * offset is measured with this font.
 *
 * "sans-serif" is Android's own alias for Roboto, the face the rest of the UI
 * is already set in, so the Skia text matches the `Text` around it.
 */
const FAMILY = Platform.select({ android: 'sans-serif', default: 'System' });

/** `matchFont`, against a family that exists on both platforms. */
export const uiFont = (style: FontStyle) => matchFont({ fontFamily: FAMILY, ...style });
