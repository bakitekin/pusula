import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ActionButton } from '@/components/search/action-button';
import { getAsset } from '@/lib/market/assets';
import { colors, layout, motion, radius, spacing, type } from '@/lib/theme';

import { IconButton } from './icon-button';

export type WatchlistRemovedRowProps = {
  assetId: string;
  onUndo: () => void;
  onDismiss: () => void;
  reduceMotion: boolean;
};

const APPEAR = FadeIn.duration(motion.stateChangeMs);

/**
 * Stands in the removed asset's place with "Geri al" (INT-07), so the result of
 * the removal is visible where it happened and can be reversed without hunting.
 */
export const WatchlistRemovedRow = ({ assetId, onUndo, onDismiss, reduceMotion }: WatchlistRemovedRowProps) => {
  const name = getAsset(assetId)?.name ?? assetId;

  return (
    <Animated.View entering={reduceMotion ? undefined : APPEAR} style={styles.wrap}>
      <View style={styles.card}>
        <Text style={styles.text} accessibilityLiveRegion="polite">
          {`${name} listeden çıkarıldı`}
        </Text>
        <ActionButton
          label="Geri al"
          variant="tonal"
          compact
          icon={{ ios: 'arrow.uturn.backward', android: 'undo' }}
          accessibilityLabel={`Geri al: ${name}`}
          accessibilityHint="Varlığı eski sırasına geri ekler"
          onPress={onUndo}
        />
        <IconButton
          icon={{ ios: 'xmark', android: 'close' }}
          size={14}
          tint={colors.textSecondary}
          label="Bildirimi kapat"
          onPress={onDismiss}
        />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: layout.inset - 8, paddingVertical: spacing.xxs },
  card: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingLeft: spacing.md,
    paddingRight: spacing.xxs,
    paddingVertical: spacing.xxs,
    borderRadius: radius.compact,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
    backgroundColor: colors.surface,
  },
  text: { ...type.callout, flex: 1, minWidth: 140, color: colors.textPrimary },
});
