import { Text, View } from 'react-native';
import { useColors } from '../../theme';

interface Props {
  label: string;
  value: string;
  mono?: boolean;
  stacked?: boolean;
  divider?: boolean;
}

/**
 * Clean definition-list row. Used for metadata in result/settings screens.
 */
export function FieldRow({ label, value, mono = false, stacked = false, divider = true }: Props) {
  const colors = useColors();
  return (
    <View
      className={`py-md ${divider ? 'border-b border-rule' : ''}`}
    >
      <View className={stacked ? 'flex-col gap-xs' : 'flex-row justify-between items-center'}>
        <Text className="text-[13px] text-ink-mute font-medium">{label}</Text>
        <Text
          className={`text-[14px] text-ink font-semibold text-right ${mono ? 'font-mono' : ''}`}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}
