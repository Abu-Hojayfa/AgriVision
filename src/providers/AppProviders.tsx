import { useFonts } from 'expo-font';
import {
  NotoSansBengali_400Regular,
  NotoSansBengali_500Medium,
  NotoSansBengali_700Bold,
} from '@expo-google-fonts/noto-sans-bengali';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';
import { ThemeProvider } from '@/theme';
import { I18nProvider } from '@/i18n';

/**
 * Wraps the entire app with theme + i18n + font loading.
 *
 * Providers are ordered so:
 *   - ThemeProvider sits at the top so all consumers can read colors.
 *   - I18nProvider sits below theme (i18n doesn't depend on theme).
 *
 * Fonts are loaded before children render: we hold the tree on the splash
 * screen via `SplashScreen.preventAutoHideAsync()` until Noto Sans Bengali
 * is ready, then release. If the font fails to load we still proceed
 * (system font will render Bengali via the OS).
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const [fontsLoaded, fontError] = useFonts({
    NotoSansBengali_400Regular,
    NotoSansBengali_500Medium,
    NotoSansBengali_700Bold,
  });

  useEffect(() => {
    // Prevent the splash screen from auto-hiding; we keep it visible until
    // fonts are ready so the user doesn't see a flash of un-styled Bengali.
    SplashScreen.preventAutoHideAsync().catch(() => {
      // already hidden or unavailable (e.g. web) — ignore
    });
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {
        // best-effort
      });
    }
  }, [fontsLoaded, fontError]);

  return (
    <ThemeProvider>
      <I18nProvider>{children}</I18nProvider>
    </ThemeProvider>
  );
}