/**
 * Token-only exports of typography metadata. These are plain numbers/strings
 * so they can be consumed by tools like tailwind.config.js without pulling in
 * React Native types.
 */

// NOTE: do not import 'react-native' here. tailwind.config.js loads this
// file in plain Node at build time, where React Native's Flow-typed entry
// point cannot be parsed — that breaks the whole Metro/NativeWind build.
// A generic family name is also the honest value: the Tailwind config is
// generated once for every platform, so a per-platform select() could
// never take effect here anyway.
const monoFamily = 'monospace';

export const fontFamilies = {
  sans: undefined as undefined | string, // system font
  mono: monoFamily,
} as const;

type TokenEntry = { size: number; lh: number };

export const fontSizes: Record<string, TokenEntry> = {
  display: { size: 32, lh: 36 },
  title: { size: 22, lh: 26 },
  heading: { size: 17, lh: 22 },
  body: { size: 15, lh: 22 },
  bodyMedium: { size: 15, lh: 22 },
  caption: { size: 12, lh: 16 },
  micro: { size: 10, lh: 14 },
  numXL: { size: 56, lh: 60 },
  numL: { size: 28, lh: 32 },
  numM: { size: 17, lh: 22 },
  numS: { size: 12, lh: 16 },
};
