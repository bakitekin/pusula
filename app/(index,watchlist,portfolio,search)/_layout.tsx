import Stack from 'expo-router/stack';

import { colors } from '@/lib/theme';

/**
 * One stack per tab, sharing the detail and trade routes so any tab can push an
 * asset and present the trade sheet without leaving its own history (NAV-03).
 */
export const unstable_settings = {
  index: { anchor: 'index' },
  watchlist: { anchor: 'watchlist' },
  portfolio: { anchor: 'portfolio' },
  search: { anchor: 'search' },
};

const TITLES: Record<string, string> = {
  index: 'Piyasalar',
  watchlist: 'İzleme Listesi',
  portfolio: 'Portföy',
  search: 'Ara',
};

export default function TabStackLayout({ segment }: { segment: string }) {
  const screen = segment.match(/\((.*)\)/)?.[1] ?? 'index';

  return (
    <Stack
      screenOptions={{
        headerTransparent: true,
        headerShadowVisible: false,
        headerLargeTitleShadowVisible: false,
        headerLargeStyle: { backgroundColor: 'transparent' },
        headerTitleStyle: { color: colors.textPrimary },
        headerLargeTitleStyle: { color: colors.textPrimary },
        headerTintColor: colors.accent,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}>
      {/* The tab's own root first (it is the anchor), then the other roots — a
          deep link can push one of those onto this tab's stack, and it should
          still get its Turkish title rather than the route name. */}
      <Stack.Screen
        name={screen}
        options={{ title: TITLES[screen], headerLargeTitleEnabled: true }}
      />
      {Object.keys(TITLES)
        .filter((name) => name !== screen)
        .map((name) => (
          <Stack.Screen key={name} name={name} options={{ title: TITLES[name] }} />
        ))}
      <Stack.Screen name="asset/[id]" options={{ title: '', headerLargeTitleEnabled: false }} />
      <Stack.Screen
        name="trade/[id]"
        options={{
          presentation: 'formSheet',
          sheetGrabberVisible: true,
          sheetAllowedDetents: [1.0],
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </Stack>
  );
}
