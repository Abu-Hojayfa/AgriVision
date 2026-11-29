/**
 * Diagnostic-instrument palette — entrypoint for theme tokens.
 *
 * The full set of palettes (light/dark) lives in `./palettes.ts`.
 * This file exposes:
 *   - `light`, `dark`: full palettes
 *   - `palettes`: { light, dark } map (re-exported for convenience)
 *   - `colors`: alias for `light` — kept for back-compat with the old
 *     single-palette API. New code should prefer `useColors()` from
 *     `./ThemeContext` so the active palette is read at runtime.
 */

import { palettes } from './palettes';

export { palettes, resolvePalette } from './palettes';
export type { Palette, PaletteName } from './palettes';

export const light = palettes.light;
export const dark = palettes.dark;

/**
 * Default palette used by code paths that haven't migrated to useColors()
 * yet (e.g. module-level StyleSheet.create blocks). At runtime, components
 * inside a ThemeProvider should read the active palette via useColors().
 */
export const colors = light;

export type ColorKey = keyof typeof colors;

/**
 * Same shape as `colors` (alias for tooling that wants a stable map).
 */
export const palette = colors;