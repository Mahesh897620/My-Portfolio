/**
 * themes.js — Colour-theme definitions for the theme picker.
 *
 * Each entry maps to a `data-color-theme` value that is applied to
 * <html>, see the CSS custom-property blocks in index.css.
 *
 * `swatch` / `swatchAccent` are plain hex codes used ONLY in the
 * ThemePicker UI (not in CSS vars) so the picker can render colour
 * circles without reading computed styles at runtime.
 */
export const COLOR_THEMES = [
  {
    id:           'ocean',
    label:        'Ocean Blue',
    emoji:        '🌊',
    swatch:       '#3b82f6',   // primary-500 equivalent
    swatchAccent: '#6366f1',   // accent equivalent
    description:  'Classic blue — crisp, professional, wide-gamut',
  },
  {
    id:           'purple',
    label:        'Midnight Purple',
    emoji:        '🌌',
    swatch:       '#8b5cf6',
    swatchAccent: '#d946ef',
    description:  'Deep violet and fuchsia — bold and futuristic',
  },
  {
    id:           'forest',
    label:        'Forest Green',
    emoji:        '🌿',
    swatch:       '#10b981',
    swatchAccent: '#14b8a6',
    description:  'Emerald and teal — calm, natural energy',
  },
  {
    id:           'sunset',
    label:        'Sunset Orange',
    emoji:        '🌅',
    swatch:       '#f97316',
    swatchAccent: '#f59e0b',
    description:  'Fiery orange and amber — warm and energetic',
  },
  {
    id:           'classic',
    label:        'Classic Dark',
    emoji:        '🌑',
    swatch:       '#0ea5e9',
    swatchAccent: '#a855f7',
    description:  'Sky blue and violet — minimal hacker aesthetic',
  },
]

export const DEFAULT_THEME_ID = 'ocean'
export const LS_KEY           = 'portfolio-color-theme'
