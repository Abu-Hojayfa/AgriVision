import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Platform } from 'react-native';
import { AppProviders } from '@/providers/AppProviders';
import { useColors, useTheme } from '@/theme';

function RootStack() {
  const colors = useColors();
  const { isDark } = useTheme();

  const inner = (
    <View style={[styles.root, { backgroundColor: colors.paper }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.paper },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="diagnosis/progress" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="diagnosis/[id]" />
        <Stack.Screen name="help" />
        <Stack.Screen name="spray-window" />
        <Stack.Screen name="dose-calculator" />
        <Stack.Screen name="fertilizer" />
        <Stack.Screen name="market-prices" />
        <Stack.Screen name="diary" />
        <Stack.Screen name="damage-report" />
        <Stack.Screen name="outbreaks" />
        <Stack.Screen name="crop-calendar" />
        <Stack.Screen name="genuine-product" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="about" />
        <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
      </Stack>
    </View>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webShell}>
        <View style={[styles.webFrame, { backgroundColor: colors.paper }]}>
          {inner}
        </View>
      </View>
    );
  }

  return inner;
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootStack />
    </AppProviders>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  webShell: {
    flex: 1,
    backgroundColor: '#0D1A11',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webFrame: {
    width: 393,
    height: 852,
    overflow: 'hidden',
    borderRadius: 44,
  },
});
