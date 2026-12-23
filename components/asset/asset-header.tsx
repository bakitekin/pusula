import { Stack } from 'expo-router';
import { AccessibilityInfo, Share } from 'react-native';

import { isWatched, toggleWatch, useAccount } from '@/lib/account';
import { DEMO_NOTICE, type Asset } from '@/lib/market/assets';
import { formatPrice } from '@/lib/market/format';
import { peekQuote } from '@/lib/market/store';

import { selectionTick } from './haptics';

export type AssetHeaderProps = {
  asset: Asset;
  /** Show the symbol in the bar once the page's own title has scrolled away. */
  showTitle: boolean;
};

/**
 * The detail page's navigation bar: the stack's own back button on the left,
 * share and the watchlist star on the right. Rendered after the scroll view so
 * the scroll view stays the screen's first child.
 */
export const AssetHeader = ({ asset, showTitle }: AssetHeaderProps) => {
  const { watchlist } = useAccount();
  const watched = watchlist.includes(asset.id);

  const onToggleWatch = () => {
    const adding = !isWatched(asset.id);
    toggleWatch(asset.id);
    selectionTick();
    AccessibilityInfo.announceForAccessibility(
      adding
        ? `${asset.name} izleme listesine eklendi`
        : `${asset.name} izleme listesinden çıkarıldı`,
    );
  };

  const onShare = () => {
    const price = formatPrice(peekQuote(asset.id)?.price ?? asset.price, asset);
    // The share text says it is demo data, so a made-up quote never leaves the
    // app looking like a real one.
    Share.share({ message: `${asset.name} (${asset.symbol}): ${price}\n${DEMO_NOTICE} · Pusula` }).catch(
      () => {
        // Dismissing the share sheet is not an error worth surfacing.
      },
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: showTitle ? asset.symbol : '' }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={watched ? 'star.fill' : 'star'}
          accessibilityLabel={watched ? 'İzleme listesinde' : 'İzleme listesinde değil'}
          accessibilityHint={watched ? 'İzleme listesinden çıkarır' : 'İzleme listesine ekler'}
          onPress={onToggleWatch}
        />
        <Stack.Toolbar.Button
          icon="square.and.arrow.up"
          accessibilityLabel="Paylaş"
          accessibilityHint={`${asset.name} demo fiyatını paylaşır`}
          onPress={onShare}
        />
      </Stack.Toolbar>
    </>
  );
};
