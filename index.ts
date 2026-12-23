import { Platform } from 'react-native';

import { loadSkiaWeb } from './loadSkiaWeb';

// Native registers expo-router synchronously during the initial bundle pass.
// Web has to load CanvasKit first so the first Skia <Canvas /> has it ready.
if (Platform.OS === 'web') {
  loadSkiaWeb()
    .then(() => require('expo-router/entry'))
    .catch((e: unknown) => console.error('Failed to load CanvasKit', e));
} else {
  require('expo-router/entry');
}
