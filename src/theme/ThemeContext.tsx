import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colorScheme as nwColorScheme } from 'nativewind';
import { palettes, resolvePalette, type Palette, type PaletteName } from './palettes';

/**
 * Theme mode selected by the user.
 *  - 'light'   → always use light palette
 *  - 'dark'    → always use dark palette
 *  - 'system'  → follow OS color scheme
 */
export type ThemeMode = PaletteName | 'system';

const STORAGE_KEY = '@agrivision/theme-mode';

interface ThemeContextValue {
  /** The mode the user picked (persisted). */
  mode: ThemeMode;
  /** The resolved palette to read colors from. */
  colors: Palette;
  /** True when the active palette is dark. */
  isDark: boolean;
  /** Update the mode (persisted to AsyncStorage). */
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Provider for the active color palette. Reads the persisted mode from
 * AsyncStorage on mount and resolves against the OS color scheme when
 * mode === 'system'. Children should use the `useColors()` hook.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = (useColorScheme() ?? 'light') as PaletteName;
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return;
        if (raw === 'light' || raw === 'dark' || raw === 'system') {
          setModeState(raw);
        }
      })
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {
      // best-effort persistence; failure doesn't break the UI
    });
  }, []);

  // Keep NativeWind's color scheme in lockstep with the app theme so any
  // class-based styling (dark: variants, palette utilities) follows the
  // same mode the user picked — previously the two could disagree, which
  // is why dark mode looked half-applied.
  useEffect(() => {
    try {
      nwColorScheme.set(mode);
    } catch {
      // nativewind unavailable in this build — StyleSheet colors still apply
    }
  }, [mode]);

  const value = useMemo<ThemeContextValue>(() => {
    const palette = resolvePalette(mode, system);
    return {
      mode,
      colors: palette,
      isDark: palette === palettes.dark,
      setMode,
    };
  }, [mode, system, setMode]);

  // While the persisted mode hasn't been read yet we still render children —
  // a single paint with the default (system) is fine. This avoids a flash
  // of empty content.
  void hydrated;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Read the active palette. Returns the `colors` object with the same keys
 * across modes (paper, ink, rule, accent, etc.) so component code never
 * needs a light/dark branch.
 */
export function useColors(): Palette {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useColors() must be used inside a <ThemeProvider>');
  }
  return ctx.colors;
}

/**
 * Read the full theme context (mode + setter + isDark). Use this only when
 * you need to switch modes (SettingsScreen) or branch on dark mode.
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme() must be used inside a <ThemeProvider>');
  }
  return ctx;
}