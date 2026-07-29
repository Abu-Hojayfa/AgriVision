/**
 * AgriVision consumer-app palette.
 *
 * Design system (Section 14 — UI/UX):
 *   Primary green: #2E7D32
 *   White backgrounds, rounded cards, friendly typography.
 *
 * Two variants:
 *   light: white paper, deep forest ink
 *   dark : near-black surface, warm parchment ink (v2 scope)
 *
 * Key names are intentionally identical across both palettes so consumer
 * code (StyleSheets, useColors hook) never needs a mode check.
 */

const light = {
  // Surfaces
  paper: '#FFFFFF',           // pure white — primary background
  paperDeep: '#F8FAFC',       // slate-50 neutral — card / inset panels

  // Text
  ink: '#0F172A',             // slate-900 high contrast — primary text
  inkSoft: '#334155',         // slate-700 — secondary text
  inkMute: '#64748B',         // slate-500 — captions, placeholders

  // Borders / Dividers
  rule: '#E2E8F0',            // slate-200 — subtle crisp border
  ruleSoft: '#F1F5F9',        // slate-100 — light divider

  // Primary accent — vibrant emerald leaf green
  accent: '#16A34A',
  accentDeep: '#15803D',      // pressed / hover

  // Status colors — clearly distinguishable for general users
  statusHigh: '#16A34A',      // emerald green — healthy / high confidence
  statusModerate: '#F59E0B',  // amber — watch out
  statusLow: '#EF4444',       // red — act now
  statusSevere: '#991B1B',    // deep burgundy-red — critical
  statusInsufficient: '#64748B', // slate — not enough data

  // Confidence bar
  bandFill: '#16A34A',
  bandTrack: '#E2E8F0',
} as const;

const dark = {
  // Surfaces
  paper: '#0F172A',           // slate-900 dark background
  paperDeep: '#1E293B',       // slate-800 elevated card surface

  // Text
  ink: '#F8FAFC',             // slate-50 crisp light text
  inkSoft: '#CBD5E1',         // slate-300 secondary text
  inkMute: '#94A3B8',         // slate-400 muted text

  // Borders
  rule: '#334155',            // slate-700 border
  ruleSoft: '#1E293B',        // slate-800 divider

  // Accent
  accent: '#22C55E',          // bright green accent for dark mode
  accentDeep: '#16A34A',

  // Status
  statusHigh: '#22C55E',
  statusModerate: '#FBBF24',
  statusLow: '#F87171',
  statusSevere: '#F43F5E',
  statusInsufficient: '#94A3B8',

  // Confidence bar
  bandFill: '#22C55E',
  bandTrack: '#334155',
} as const;

export const palettes: { light: Palette; dark: Palette } = { light, dark };

export type Palette = Record<keyof typeof light, string>;
export type PaletteName = keyof typeof palettes;

export function resolvePalette(mode: PaletteName | 'system', system: PaletteName): Palette {
  if (mode === 'system') return palettes[system];
  return palettes[mode];
}
