// Web-only bootstrap. `index.ts` imports this before registering the app so that
// CanvasKit is ready by the time the first <Canvas /> mounts. On native the
// import is never evaluated, but Metro still needs the module to resolve.
export const loadSkiaWeb = async () => {
  const { LoadSkiaWeb } = await import('@shopify/react-native-skia/lib/module/web');
  await LoadSkiaWeb();
};
