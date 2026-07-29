import { Text, View } from 'react-native';
import { useT } from '@/i18n';
import { ConfidenceBand, RiskLevel } from '../../types';

interface Props {
  kind: 'confidence' | 'risk';
  value: ConfidenceBand | RiskLevel;
}

/**
 * Rounded pill badge — colored background with matching text.
 * Replaces the old dot + label pattern with a proper badge chip.
 */
export function StatusPill({ kind, value }: Props) {
  const t = useT();

  const config =
    kind === 'confidence'
      ? CONFIDENCE_CONFIG(value as ConfidenceBand, t)
      : RISK_CONFIG(value as RiskLevel, t);

  return (
    <View
      className="flex-row items-center rounded-full px-sm py-xs self-start"
      style={{ backgroundColor: config.bg }}
    >
      <View
        className="w-[6px] h-[6px] rounded-full mr-xs"
        style={{ backgroundColor: config.dot }}
      />
      <Text
        className="text-[11px] font-semibold uppercase tracking-wider"
        style={{ color: config.dot }}
      >
        {config.label}
      </Text>
    </View>
  );
}

function CONFIDENCE_CONFIG(
  value: ConfidenceBand,
  t: ReturnType<typeof useT>,
): { label: string; dot: string; bg: string } {
  switch (value) {
    case 'high':
      return { label: t('confidence.high'), dot: '#2E7D32', bg: '#E8F5E9' };
    case 'moderate':
      return { label: t('confidence.moderate'), dot: '#F57C00', bg: '#FFF3E0' };
    case 'low':
      return { label: t('confidence.low'), dot: '#D32F2F', bg: '#FFEBEE' };
    case 'insufficient':
      return { label: t('confidence.insufficient'), dot: '#607D8B', bg: '#ECEFF1' };
  }
}

function RISK_CONFIG(
  value: RiskLevel,
  t: ReturnType<typeof useT>,
): { label: string; dot: string; bg: string } {
  switch (value) {
    case 'low':
      return { label: t('risk.low'), dot: '#2E7D32', bg: '#E8F5E9' };
    case 'medium':
      return { label: t('risk.medium'), dot: '#F57C00', bg: '#FFF3E0' };
    case 'high':
      return { label: t('risk.high'), dot: '#D32F2F', bg: '#FFEBEE' };
    case 'severe':
      return { label: t('risk.severe'), dot: '#880E4F', bg: '#FCE4EC' };
  }
}
