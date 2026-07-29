import { useMemo } from 'react';
import { buildTypography, type Typography } from './typography';
import { useI18n } from '@/i18n';

/**
 * Return the typography object for the active locale.
 * Switches the sans family to Noto Sans Bengali when locale === 'bn'.
 */
export function useTypography(): Typography {
  const { locale } = useI18n();
  return useMemo(() => buildTypography(locale), [locale]);
}
