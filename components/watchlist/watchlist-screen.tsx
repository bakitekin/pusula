import * as Haptics from 'expo-haptics';
import { Stack } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';

import { Footnote, RowSeparator, SectionHeader } from '@/components/search/list-parts';
import { AssetRow, DemoNotice } from '@/components/ui';
import { isWatched, moveWatch, toggleWatch, useAccount } from '@/lib/account';
import { getAsset } from '@/lib/market/assets';
import { colors, motion, spacing } from '@/lib/theme';

import { useLastRemoval } from './use-last-removal';
import { EDIT_ROW_TEXT_INSET, WatchlistEditRow } from './watchlist-edit-row';
import { WatchlistEmpty } from './watchlist-empty';
import { WatchlistRemovedRow } from './watchlist-removed-row';
import { WatchlistSummary } from './watchlist-summary';

/** Rows glide to their new place on reorder, so the move is visible (INT-03). */
const MOVE = LinearTransition.duration(motion.stateChangeMs);

/**
 * İzleme Listesi: the user's assets in their own order with today's breadth on
 * top. "Düzenle" in the header switches the rows to remove/reorder buttons;
 * the last removal can be undone in place.
 */
export const WatchlistScreen = () => {
  const { watchlist } = useAccount();
  const [editingWanted, setEditingWanted] = useState(false);
  const { removal, undo, dismiss } = useLastRemoval(watchlist);
  const reduceMotion = useReducedMotion();

  const empty = watchlist.length === 0;
  // Emptying the list ends edit mode for good — a later quick-add or undo
  // should land in the normal list, not silently back in edit mode.
  if (empty && editingWanted) setEditingWanted(false);
  const editing = editingWanted && !empty;

  const toggleEditing = () => {
    dismiss();
    setEditingWanted(!editing);
  };

  const move = (index: number, direction: -1 | 1) => {
    const to = index + direction;
    if (to < 0 || to >= watchlist.length) return;
    moveWatch(index, to);
    Haptics.selectionAsync();
    const name = getAsset(watchlist[index])?.name ?? watchlist[index];
    AccessibilityInfo.announceForAccessibility(`${name}, ${to + 1}. sıraya taşındı`);
  };

  const remove = (id: string) => {
    // A second tap before the row unmounts must not toggle it back in (INT-08).
    if (!isWatched(id)) return;
    toggleWatch(id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const removedRow = removal ? (
    <WatchlistRemovedRow
      key={`removed-${removal.id}`}
      assetId={removal.id}
      onUndo={undo}
      onDismiss={dismiss}
      reduceMotion={reduceMotion}
    />
  ) : null;
  const removedAt = removal ? Math.min(removal.index, watchlist.length) : -1;

  const rows: ReactNode[] = [];
  watchlist.forEach((id, index) => {
    if (index === removedAt) rows.push(removedRow);
    const asset = getAsset(id);
    if (!asset) return;
    rows.push(
      <Animated.View key={id} layout={reduceMotion ? undefined : MOVE}>
        {index > 0 && index !== removedAt ? (
          <RowSeparator inset={editing ? EDIT_ROW_TEXT_INSET : undefined} />
        ) : null}
        {editing ? (
          <WatchlistEditRow
            asset={asset}
            index={index}
            count={watchlist.length}
            onRemove={() => remove(id)}
            onMove={(direction) => move(index, direction)}
          />
        ) : (
          <AssetRow asset={asset} />
        )}
      </Animated.View>,
    );
  });
  if (removedAt === watchlist.length) rows.push(removedRow);

  return (
    <>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={styles.screen}
        contentContainerStyle={styles.content}>
        {empty ? (
          <>
            {removedRow}
            <WatchlistEmpty />
          </>
        ) : (
          <>
            <WatchlistSummary ids={watchlist} />
            <DemoNotice />
            <SectionHeader
              title={editing ? 'Listeyi düzenle' : 'Listem'}
              detail={`${watchlist.length} varlık`}
            />
            {editing ? (
              <Footnote>
                Sırayı oklarla değiştir, eksi düğmesiyle listeden çıkar. Çıkardığın varlığı geri
                alabilirsin.
              </Footnote>
            ) : null}
            <View style={styles.list}>{rows}</View>
            {editing ? null : (
              <Footnote>
                Bir varlığa uzun basarak Al, Sat ve listeden çıkarma seçeneklerini açabilirsin.
              </Footnote>
            )}
          </>
        )}
      </ScrollView>

      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          hidden={empty}
          variant={editing ? 'done' : 'plain'}
          accessibilityHint={
            editing ? 'Düzenlemeyi bitirir' : 'Varlıkları sıralamak ve çıkarmak için düzenleme açar'
          }
          onPress={toggleEditing}>
          {editing ? 'Bitti' : 'Düzenle'}
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl },
  list: { marginTop: spacing.xs },
});
