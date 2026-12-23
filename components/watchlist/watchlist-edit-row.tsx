import { StyleSheet, Text, View } from 'react-native';

import { AssetMark } from '@/components/ui';
import { ASSET_CLASS_LABEL, type Asset } from '@/lib/market/assets';
import { colors, controls, layout, spacing, type } from '@/lib/theme';

import { IconButton } from './icon-button';

export type WatchlistEditRowProps = {
  asset: Asset;
  index: number;
  count: number;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
};

/**
 * A watchlist row in edit mode. Removing and reordering are plain buttons, not
 * swipes or drags, so they are visible and work with VoiceOver (INT-01).
 * Labels put the asset name after a colon to avoid Turkish case suffixes.
 */
export const WatchlistEditRow = ({ asset, index, count, onRemove, onMove }: WatchlistEditRowProps) => {
  const first = index === 0;
  const last = index === count - 1;

  return (
    <View style={styles.row}>
      <IconButton
        icon={{ ios: 'minus.circle.fill', android: 'remove_circle' }}
        size={22}
        tint={colors.danger}
        label={`Listeden çıkar: ${asset.name}`}
        hint="Geri alabilirsin"
        onPress={onRemove}
      />
      <AssetMark asset={asset} size={MARK} />
      <View
        style={styles.body}
        accessible
        accessibilityLabel={`${asset.name}, ${index + 1}. sırada, toplam ${count}`}>
        <Text style={styles.name} numberOfLines={2}>
          {asset.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {`${index + 1}. sıra · ${asset.symbol} · ${ASSET_CLASS_LABEL[asset.assetClass]}`}
        </Text>
      </View>
      <IconButton
        icon={{ ios: 'chevron.up', android: 'keyboard_arrow_up' }}
        filled
        label={`Yukarı taşı: ${asset.name}`}
        hint={first ? 'Zaten en üstte' : undefined}
        disabled={first}
        onPress={() => onMove(-1)}
      />
      <IconButton
        icon={{ ios: 'chevron.down', android: 'keyboard_arrow_down' }}
        filled
        label={`Aşağı taşı: ${asset.name}`}
        hint={last ? 'Zaten en altta' : undefined}
        disabled={last}
        onPress={() => onMove(1)}
      />
    </View>
  );
};

const PAD_LEFT = layout.inset - 12;
const GAP = spacing.xxs;
const MARK = 36;
const BODY_GAP = spacing.xs;

/** Where this row's text starts, so separators line up with it. */
export const EDIT_ROW_TEXT_INSET = PAD_LEFT + controls.minTouch + GAP + MARK + GAP + BODY_GAP;

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    // The 44 pt remove button carries its own padding; keep the mark on the row grid.
    paddingLeft: PAD_LEFT,
    paddingRight: layout.inset - 8,
    paddingVertical: spacing.xs,
    gap: GAP,
    backgroundColor: colors.background,
  },
  body: { flex: 1, minWidth: 0, marginLeft: BODY_GAP },
  name: { ...type.headline, color: colors.textPrimary },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
});
