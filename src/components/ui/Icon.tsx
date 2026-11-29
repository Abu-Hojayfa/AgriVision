import { ComponentProps } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../../theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

interface IconProps {
  name: IconName;
  size?: IconSize | number;
  color?: string;
}

/**
 * Single source of truth for iconography across AgriVision.
 * MaterialCommunityIcons: ~7000 glyphs, consistent 24px grid, hairline-friendly.
 *
 * Default tint is `colors.ink` so icons sit on the paper background like
 * measurement marks rather than accent bling.
 */
export function Icon({ name, size = 'md', color, ...rest }: IconProps) {
  const colors = useColors();
  const resolvedColor = color ?? colors.ink;
  const px = resolveSize(size);
  // MaterialCommunityIcons forwards `color` and `size` directly. Cast to
  // any to bypass the strict prop typing we don't care about.
  return (
    <MaterialCommunityIcons
      name={name}
      size={px}
      color={resolvedColor}
      {...rest}
    />
  );
}

function resolveSize(size: IconSize | number): number {
  if (typeof size === 'number') return size;
  switch (size) {
    case 'xs':
      return 12;
    case 'sm':
      return 14;
    case 'md':
      return 18;
    case 'lg':
      return 22;
    case 'xl':
      return 28;
    case 'xxl':
      return 36;
  }
}

/**
 * Catalog of icon names used in the app. Keeping these as named exports
 * prevents drift (no string typos, easy global rename) and gives a single
 * place to swap families if we ever need to.
 */
export const Icons = {
  // Navigation
  home: 'home-variant-outline',
  log: 'book-open-page-variant-outline',
  ask: 'comment-question-outline',
  // Scan
  camera: 'camera-outline',
  gallery: 'image-multiple-outline',
  grid: 'view-grid-outline',
  // Status
  check: 'check',
  checkBold: 'check-bold',
  arrowUp: 'arrow-up',
  arrowDown: 'arrow-down',
  arrowRight: 'arrow-top-right',
  reload: 'reload',
  pencil: 'pencil-outline',
  // Crops
  leaf: 'leaf',
  // Risk / disease
  alert: 'alert-outline',
  alertBold: 'alert',
  shieldAlert: 'shield-alert',
  bug: 'bug-outline',
  bacteria: 'bacteria-outline',
  shieldCheck: 'shield-check-outline',
  // Pipeline stages
  upload: 'cloud-upload-outline',
  imageCheck: 'image-search-outline',
  crop: 'leaf-maple',
  disease: 'bacteria-outline',
  weather: 'weather-partly-rainy',
  knowledge: 'book-search-outline',
  decision: 'scale-balance',
  // Ask / expert help
  mic: 'microphone',
  micSlash: 'microphone-off',
  phone: 'phone',
  // Profile / settings
  profile: 'account-circle-outline',
  cog: 'cog-outline',
  // Theme toggle
  sun: 'white-balance-sunny',
  moon: 'weather-night',
  half: 'theme-light-dark',
} as const satisfies Record<string, IconName>;