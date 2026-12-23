import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, controls, layout, radius } from '@/lib/theme';

/**
 * A link or stale history entry pointed at an asset that is not in the
 * catalogue. Says what happened and offers a way on (NAV-08): back where the
 * user came from, or Piyasalar when there is nothing to go back to.
 */
export const AssetNotFound = ({ id }: { id?: string }) => {
  const canGoBack = router.canGoBack();

  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/(index)' as never);
  };

  return (
    <>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={styles.root}
        contentContainerStyle={styles.content}>
        <View style={styles.icon} accessible={false} importantForAccessibility="no-hide-descendants">
          <SymbolView
            name={{ ios: 'questionmark.circle', android: 'help' }}
            size={44}
            tintColor={colors.textSecondary}
          />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          Varlık bulunamadı
        </Text>
        <Text style={styles.body}>
          {id
            ? `“${id}” adlı bir varlık Pusula’da yok. Bağlantı eskimiş ya da varlık listeden kaldırılmış olabilir.`
            : 'Hangi varlığın açılacağı belirtilmemiş.'}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={leave}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <Text style={styles.buttonLabel}>{canGoBack ? 'Geri dön' : 'Piyasalara git'}</Text>
        </Pressable>
      </ScrollView>
      <Stack.Screen options={{ title: 'Bulunamadı' }} />
    </>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: {
    paddingHorizontal: layout.inset,
    paddingTop: 48,
    paddingBottom: 32,
    alignItems: 'center',
    gap: 12,
  },
  icon: { marginBottom: 4 },
  title: { color: colors.textPrimary, fontSize: 22, fontWeight: '600', textAlign: 'center' },
  body: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 360,
  },
  button: {
    marginTop: 12,
    minHeight: controls.primaryButtonHeight,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: radius.chip,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.82 },
  buttonLabel: { color: colors.onAccent, fontSize: 17, fontWeight: '600' },
});
