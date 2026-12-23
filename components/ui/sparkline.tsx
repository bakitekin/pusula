import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import { getAsset } from '@/lib/market/assets';
import { sparkline } from '@/lib/market/series';
import { colors } from '@/lib/theme';

const cache = new Map<string, number[]>();

/** The 1D sparkline for an asset, built once per session. */
const pointsFor = (id: string) => {
  let pts = cache.get(id);
  if (!pts) {
    const asset = getAsset(id);
    pts = asset ? sparkline(asset) : [];
    cache.set(id, pts);
  }
  return pts;
};

export type SparklineProps = {
  assetId: string;
  width?: number;
  height?: number;
  /** Override colour; defaults to up/down by the 1D direction. */
  color?: string;
};

/** A small 1D trend line. Decorative — the row's text carries the numbers. */
export const Sparkline = ({ assetId, width = 64, height = 28, color }: SparklineProps) => {
  const points = pointsFor(assetId);

  const path = useMemo(() => {
    const b = Skia.PathBuilder.Make();
    if (points.length < 2) return b.build();
    const min = Math.min(...points);
    const max = Math.max(...points);
    const span = max - min || 1;
    points.forEach((v, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - 2 - ((v - min) / span) * (height - 4);
      if (i === 0) b.moveTo(x, y);
      else b.lineTo(x, y);
    });
    return b.build();
  }, [points, width, height]);

  const rising = points.length > 1 && points[points.length - 1] >= points[0];

  return (
    <Canvas style={{ width, height }} pointerEvents="none">
      <Path
        path={path}
        style="stroke"
        strokeWidth={1.6}
        strokeJoin="round"
        strokeCap="round"
        color={color ?? (rising ? colors.up : colors.down)}
      />
    </Canvas>
  );
};
