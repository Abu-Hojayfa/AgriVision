import { Pressable, Text, View, ViewStyle } from 'react-native';
import { Icon, Icons, type IconName } from './Icon';
import { useColors } from '../../theme';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  rightIcon?: IconName;
  rightAdornment?: string;
  leftIcon?: IconName;
  disabled?: boolean;
  style?: ViewStyle;
}

/**
 * Consumer-friendly button.
 * Primary  — green fill, white text, fully rounded (pill).
 * Secondary — white fill, green border + text.
 * Ghost    — transparent, green text.
 */
export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  rightIcon,
  rightAdornment,
  leftIcon,
  disabled,
  style,
}: Props) {
  const colors = useColors();

  const containerClass =
    variant === 'primary'
      ? 'bg-accent rounded-xl py-4 px-5 active:opacity-80'
      : variant === 'secondary'
      ? 'bg-paper border border-accent rounded-xl py-4 px-5 active:opacity-80'
      : 'py-4 px-5 active:opacity-70';

  const labelColor =
    variant === 'primary' ? '#FFFFFF' : colors.accent;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`${containerClass} ${disabled ? 'opacity-40' : ''}`}
      style={style}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-sm">
          {leftIcon ? <Icon name={leftIcon} size="md" color={labelColor} /> : null}
          <Text
            className="text-[15px] font-semibold"
            style={{ color: labelColor, letterSpacing: 0.2 }}
          >
            {label}
          </Text>
        </View>
        {rightIcon ? (
          <Icon name={rightIcon} size="md" color={labelColor} />
        ) : rightAdornment ? (
          <Text className="text-[12px] font-semibold" style={{ color: labelColor }}>
            {rightAdornment}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
