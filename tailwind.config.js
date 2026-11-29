/** @type {import('tailwindcss').Config} */
const { hairline, px, xs, sm, md, lg, xl, xxl, xxxl } = require('./src/theme/spacing');
const { palette } = require('./src/theme/colors');
const { fontFamilies, fontSizes } = require('./src/theme/typography-tokens');

module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        paper: palette.paper,
        'paper-deep': palette.paperDeep,
        ink: palette.ink,
        'ink-soft': palette.inkSoft,
        'ink-mute': palette.inkMute,
        rule: palette.rule,
        'rule-soft': palette.ruleSoft,
        accent: palette.accent,
        'accent-deep': palette.accentDeep,
        'status-high': palette.statusHigh,
        'status-moderate': palette.statusModerate,
        'status-low': palette.statusLow,
        'status-severe': palette.statusSevere,
        'status-insufficient': palette.statusInsufficient,
        'band-fill': palette.bandFill,
        'band-track': palette.bandTrack,
      },
      fontFamily: {
        sans: fontFamilies.sans,
        mono: fontFamilies.mono,
      },
      fontSize: {
        'display': [fontSizes.display.size, { lineHeight: `${fontSizes.display.lh}px`, letterSpacing: '-0.5' }],
        'title': [fontSizes.title.size, { lineHeight: `${fontSizes.title.lh}px`, letterSpacing: '-0.3' }],
        'heading': [fontSizes.heading.size, { lineHeight: `${fontSizes.heading.lh}px` }],
        'body': [fontSizes.body.size, { lineHeight: `${fontSizes.body.lh}px` }],
        'body-medium': [fontSizes.body.size, { lineHeight: `${fontSizes.body.lh}px` }],
        'caption': [fontSizes.caption.size, { lineHeight: `${fontSizes.caption.lh}px`, letterSpacing: '0.4' }],
        'micro': [fontSizes.micro.size, { lineHeight: `${fontSizes.micro.lh}px`, letterSpacing: '0.8' }],
        'num-xl': [fontSizes.numXL.size, { lineHeight: `${fontSizes.numXL.lh}px`, letterSpacing: '-1' }],
        'num-l': [fontSizes.numL.size, { lineHeight: `${fontSizes.numL.lh}px`, letterSpacing: '-0.5' }],
        'num-m': [fontSizes.numM.size, { lineHeight: `${fontSizes.numM.lh}px` }],
        'num-s': [fontSizes.numS.size, { lineHeight: `${fontSizes.numS.lh}px` }],
      },
      spacing: {
        hairline,
        px,
        xs,
        sm,
        md,
        lg,
        xl,
        xxl,
        xxxl,
      },
      borderRadius: {
        none: '0',
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        full: '9999px',
      },
      borderWidth: {
        hairline: `${hairline}px`,
        px: `${px}px`,
      },
    },
  },
  plugins: [],
};
