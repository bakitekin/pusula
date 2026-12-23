import { DarkTheme, ThemeProvider } from 'expo-router/react-navigation';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { colors } from '@/lib/theme';

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.background,
    primary: colors.accent,
    text: colors.textPrimary,
    border: colors.separator,
  },
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style="light" />
        <NativeTabs tintColor={colors.accent} minimizeBehavior="onScrollDown">
          <NativeTabs.Trigger name="(index)">
            <NativeTabs.Trigger.Icon sf="chart.line.uptrend.xyaxis" md="show_chart" />
            <NativeTabs.Trigger.Label>Piyasalar</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="(watchlist)">
            <NativeTabs.Trigger.Icon sf={{ default: 'star', selected: 'star.fill' }} md="star" />
            <NativeTabs.Trigger.Label>İzleme</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="(portfolio)">
            <NativeTabs.Trigger.Icon
              sf={{ default: 'chart.pie', selected: 'chart.pie.fill' }}
              md="pie_chart"
            />
            <NativeTabs.Trigger.Label>Portföy</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="(search)" role="search">
            <NativeTabs.Trigger.Label>Ara</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        </NativeTabs>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
