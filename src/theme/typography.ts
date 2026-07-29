import { Platform, type TextStyle } from 'react-native';

/**
 * Two type families:
 *  - sans (system, or Noto Sans Bengali when locale === 'bn')
 *  - mono (system monospace on iOS/Android) for confidence numerics,
 *    diagnosis IDs, and pipeline timestamps
 *
 * Numerics use a tabular-feel via fontVariant and tight letter spacing.
 */

const monoFamily = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

const sansFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

export const FONT_FAMILIES = {
  sans: sansFamily,
  mono: monoFamily,
  /** Loaded at runtime via expo-font from @expo-google-fonts/noto-sans-bengali */
  bn: 'NotoSansBengali_400Regular',
  bnMedium: 'NotoSansBengali_500Medium',
  bnBold: 'NotoSansBengali_700Bold',
} as const;

type FontFamily = string | undefined;

function withFamily(base: TextStyle, family: FontFamily): TextStyle {
  if (!family) return base;
  return { ...base, fontFamily: family };
}

/**
 * Build the typography object for a given locale.
 * When locale === 'bn', the sans family is overridden to Noto Sans Bengali.
 * Mono typography is left alone — Bengali doesn't render inside our
 * confidence numerals.
 */
export function buildTypography(locale: 'en' | 'bn') {
  const useBengali = locale === 'bn';
  const sansReg: FontFamily = useBengali ? FONT_FAMILIES.bn : undefined;
  const sansMed: FontFamily = useBengali ? FONT_FAMILIES.bnMedium : undefined;
  const sansBold: FontFamily = useBengali ? FONT_FAMILIES.bnBold : undefined;

  return {
    // Sans typography — three implicit weights so a screen that wants
    // 600 or 700 weight doesn't fall back to whatever the renderer picks.
    displaySans: withFamily(
      {
        fontSize: 32,
        lineHeight: 36,
        letterSpacing: -0.5,
        fontWeight: '700',
      },
      sansBold,
    ),
    titleSans: withFamily(
      {
        fontSize: 22,
        lineHeight: 26,
        letterSpacing: -0.3,
        fontWeight: '700',
      },
      sansBold,
    ),
    headingSans: withFamily(
      {
        fontSize: 17,
        lineHeight: 22,
        letterSpacing: 0,
        fontWeight: '600',
      },
      sansMed,
    ),
    bodySans: withFamily(
      {
        fontSize: 15,
        lineHeight: 22,
        letterSpacing: 0,
        fontWeight: '400',
      },
      sansReg,
    ),
    bodyMediumSans: withFamily(
      {
        fontSize: 15,
        lineHeight: 22,
        letterSpacing: 0,
        fontWeight: '600',
      },
      sansMed,
    ),
    captionSans: withFamily(
      {
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: 0.4,
        fontWeight: '500',
        textTransform: 'uppercase',
      },
      sansMed,
    ),
    microSans: withFamily(
      {
        fontSize: 10,
        lineHeight: 14,
        letterSpacing: 0.8,
        fontWeight: '600',
        textTransform: 'uppercase',
      },
      sansBold,
    ),
    eyebrowSans: withFamily(
      {
        fontSize: 10,
        lineHeight: 12,
        letterSpacing: 0.5,
        fontWeight: '400',
        textTransform: 'uppercase',
      },
      sansMed,
    ),

    // Mono numerics — locale-independent
    numXL: {
      fontFamily: monoFamily,
      fontSize: 56,
      lineHeight: 60,
      letterSpacing: -1,
      fontWeight: '700',
    } as TextStyle,
    numL: {
      fontFamily: monoFamily,
      fontSize: 28,
      lineHeight: 32,
      letterSpacing: -0.5,
      fontWeight: '700',
    } as TextStyle,
    numM: {
      fontFamily: monoFamily,
      fontSize: 17,
      lineHeight: 22,
      letterSpacing: 0,
      fontWeight: '600',
    } as TextStyle,
    numS: {
      fontFamily: monoFamily,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0,
      fontWeight: '600',
    } as TextStyle,
  } as const;
}

export type Typography = ReturnType<typeof buildTypography>;

/**
 * Static typography object kept for back-compat with module-level
 * StyleSheet.create blocks. New code should use `useTypography()`.
 * Uses the default sans family (locale = 'en').
 */
export const typography = {
  // Sans
  display: { fontSize: 32, lineHeight: 36, letterSpacing: -0.5, fontWeight: '700' } as TextStyle,
  title: { fontSize: 22, lineHeight: 26, letterSpacing: -0.3, fontWeight: '700' } as TextStyle,
  heading: { fontSize: 17, lineHeight: 22, letterSpacing: 0, fontWeight: '600' } as TextStyle,
  body: { fontSize: 15, lineHeight: 22, letterSpacing: 0, fontWeight: '400' } as TextStyle,
  bodyMedium: { fontSize: 15, lineHeight: 22, letterSpacing: 0, fontWeight: '600' } as TextStyle,
  caption: { fontSize: 12, lineHeight: 16, letterSpacing: 0.4, fontWeight: '500', textTransform: 'uppercase' } as TextStyle,
  micro: { fontSize: 10, lineHeight: 14, letterSpacing: 0.8, fontWeight: '600', textTransform: 'uppercase' } as TextStyle,
  eyebrow: { fontSize: 10, lineHeight: 12, letterSpacing: 0.5, fontWeight: '400', textTransform: 'uppercase' } as TextStyle,

  // Mono numerics
  numXL: { fontFamily: monoFamily, fontSize: 56, lineHeight: 60, letterSpacing: -1, fontWeight: '700' } as TextStyle,
  numL: { fontFamily: monoFamily, fontSize: 28, lineHeight: 32, letterSpacing: -0.5, fontWeight: '700' } as TextStyle,
  numM: { fontFamily: monoFamily, fontSize: 17, lineHeight: 22, letterSpacing: 0, fontWeight: '600' } as TextStyle,
  numS: { fontFamily: monoFamily, fontSize: 12, lineHeight: 16, letterSpacing: 0, fontWeight: '600' } as TextStyle,
} as const;