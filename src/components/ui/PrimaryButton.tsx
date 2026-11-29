import { Pressable, Text, View, StyleSheet, type ViewStyle } from 'react-native';
import { Icon, type IconName } from './Icon';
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
 * Primary  — green fill, white text, rounded.
 * Secondary — surface fill, green border + text.
 * Ghost    — transparent, green text.
 * Colors come from the active palette (useColors) so the button follows
 * light/dark theme — no light-bound utility classes.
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

  const containerStyle: ViewStyle =
    variant === 'primary'
      ? { backgroundColor: colors.accent }
      : variant === 'secondary'
        ? { backgroundColor: colors.paper, borderColor: colors.accent, borderWidth: 1 }
        : { backgroundColor: 'transparent' };

  const labelColor = variant === 'primary' ? '#FFFFFF' : colors.accent;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.container,
        containerStyle,
        style,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.leftGroup}>
          {leftIcon ? <Icon name={leftIcon} size="md" color={labelColor} /> : null}
          <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
        </View>
        {rightIcon ? (
          <Icon name={rightIcon} size="md" color={labelColor} />
        ) : rightAdornment ? (
          <Text style={[styles.adornment, { color: labelColor }]}>{rightAdornment}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  adornment: {
    fontSize: 12,
    fontWeight: '600',
  },
});
