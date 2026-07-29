import { Platform } from 'react-native';

/**
 * Token-only exports of typography metadata. These are plain numbers/strings
 * so they can be consumed by tools like tailwind.config.js without pulling in
 * React Native types.
 */

const monoFamily = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const fontFamilies = {
  sans: undefined as undefined | string, // system font
  mono: monoFamily,
} as const;

type TokenEntry = { size: number; lh: number };

export const fontSizes = {
  display: { size: 32, lh: 36 } satisfies TokenEntry,
  title: { size: 22, lh: 26 } satisfies TokenEntry,
  heading: { size: 17, lh: 22 } satisfies TokenEntry,
  body: { size: 15, lh: 22 } satisfies TokenEntry,
  bodyMedium: { size: 15, lh: 22 } satisfies TokenEntry,
  caption: { size: 12, lh: 16 } satisfies TokenEntry,
  micro: { size: 10, lh: 14 } satisfies TokenEntry,
  numXL: { size: 56, lh: 60 } satisfies TokenEntry,
  numL: { size: 28, lh: 32 } satisfies TokenEntry,
  numM: { size: 17, lh: 22 } satisfies TokenEntry,
  numS: { size: 12, lh: 16 } satisfies TokenEntry,
} as const;
