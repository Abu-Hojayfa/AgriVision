/**
 * Spacing + radius scale — Section 14 §14:
 *   Spacing: 4 / 8 / 16 / 24 / 32 dp
 *   Components use rounded cards (12–16px) and pill shapes (9999px)
 */
export const spacing = {
  hairline: 1,
  px: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

// Re-export every spacing key as a top-level named export so tailwind.config.js
// can `require('./src/theme/spacing').hairline` etc.
export const hairline = spacing.hairline;
export const px = spacing.px;
export const xs = spacing.xs;
export const sm = spacing.sm;
export const md = spacing.md;
export const lg = spacing.lg;
export const xl = spacing.xl;
export const xxl = spacing.xxl;
export const xxxl = spacing.xxxl;