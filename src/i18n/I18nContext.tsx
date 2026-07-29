import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { en, type Translations } from './en';
import { bn } from './bn';

export type Locale = 'en' | 'bn';
export const LOCALES: Locale[] = ['en', 'bn'];
export const DEFAULT_LOCALE: Locale = 'en';

const STORAGE_KEY = '@agrivision/locale';

/**
 * `bn` may be structurally identical to `en` but with literal Bengali
 * strings, so the literal types don't unify. We type the bundles as
 * `Translations` (English shape) at runtime — the resolver handles
 * missing keys by falling back to English.
 */
const BUNDLES: Record<Locale, Translations> = {
  en: en as unknown as Translations,
  bn: bn as unknown as Translations,
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  /** Translate a key, with optional `{name}` interpolation. */
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * Resolve a flat key like `home.healthLabel` against a translations bundle.
 * Returns the fallback string if the path doesn't resolve, so a missing key
 * never crashes the UI — it just shows the key path in dev.
 */
function resolveKey(bundle: Translations, key: string): string | undefined {
  const parts = key.split('.');
  let cursor: unknown = bundle;
  for (const part of parts) {
    if (cursor && typeof cursor === 'object' && part in (cursor as Record<string, unknown>)) {
      cursor = (cursor as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof cursor === 'string' ? cursor : undefined;
}

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, name) =>
    name in params ? String(params[name]) : `{${name}}`,
  );
}

/**
 * Provider that exposes the current locale plus a `t()` translator.
 * Persists the choice to AsyncStorage under `@agrivision/locale`.
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return;
        if (raw === 'en' || raw === 'bn') {
          setLocaleState(raw);
        }
      })
      .catch(() => {
        // best-effort; default remains
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {
      // best-effort persistence; failure doesn't break the UI
    });
  }, []);

  const value = useMemo<I18nContextValue>(() => {
    const bundle = BUNDLES[locale] ?? BUNDLES[DEFAULT_LOCALE];
    return {
      locale,
      setLocale,
      t: (key: string, params?: Record<string, string | number>) => {
        const fromBundle = resolveKey(bundle, key);
        if (fromBundle !== undefined) return interpolate(fromBundle, params);
        // Fallback to English
        const fromEn = resolveKey(en, key);
        if (fromEn !== undefined) return interpolate(fromEn, params);
        // Final fallback: show the key so missing strings are obvious in dev
        return key;
      },
    };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/**
 * Read the current locale and a `t(key, params?)` translator.
 * Throws when used outside an I18nProvider.
 */
export function useT(): I18nContextValue['t'] {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useT() must be used inside an <I18nProvider>');
  return ctx.t;
}

/**
 * Read the full i18n context (locale + setter). Use this when you need to
 * switch locale (SettingsScreen) or read the current locale directly.
 */
export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n() must be used inside an <I18nProvider>');
  return ctx;
}