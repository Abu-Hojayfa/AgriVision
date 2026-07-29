import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, IconName } from './Icon';
import { useColors, spacing } from '../../theme';

interface Props {
  name: IconName;
  onPress?: () => void;
  size?: number;
  /** Color override. Defaults to ink. */
  color?: string;
  /** Background tint override. Defaults to paperDeep. */
  background?: string;
  /** Accessible label. */
  label?: string;
  /** Disable press feedback (e.g. when navigation is in progress). */
  disabled?: boolean;
}

/**
 * Square icon button with a flat background pill. Used for camera, gallery,
 * mode toggles, and similar single-tap affordances.
 */
export function IconButton({
  name,
  onPress,
  size = 24,
  color,
  background,
  label,
  disabled,
}: Props) {
  const colors = useColors();
  const fg = color ?? colors.ink;
  const bg = background ?? colors.paperDeep;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      disabled={disabled}
      accessibilityLabel={label ?? name}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: colors.ruleSoft },
        pressed && { opacity: 0.7 },
        disabled && { opacity: 0.4 },
      ]}
    >
      <View style={styles.iconBox}>
        <Icon name={name} size={size} color={fg} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: spacing.hairline,
  },
  iconBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});