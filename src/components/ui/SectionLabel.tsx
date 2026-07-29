import { View, Text } from 'react-native';
import { useColors } from '../../theme';

interface Props {
  children: string;
  eyebrow?: string;
}

/**
 * Left-aligned section header.
 */
export function SectionLabel({ children, eyebrow }: Props) {
  const colors = useColors();
  return (
    <View className="mb-md">
      {eyebrow ? (
        <Text className="text-[10px] font-medium uppercase tracking-wider mb-xs" style={{ color: colors.inkMute }}>
          {eyebrow}
        </Text>
      ) : null}
      <Text className="text-[11px] font-bold uppercase tracking-wider" style={{ color: colors.inkMute }}>
        {children}
      </Text>
    </View>
  );
}
