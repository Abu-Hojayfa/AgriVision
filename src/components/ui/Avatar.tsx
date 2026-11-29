import { View, Text, StyleSheet } from 'react-native';
import { useColors } from '@/theme';
import { Icon } from './Icon';

/**
 * The farmer's avatar: their own initials on an accent-tinted disc.
 * (This used to be a stock photo of a stranger — a placeholder that
 * looked like the app had somehow taken the user's picture.)
 * No name yet → a plain account icon.
 */
export function Avatar({ name, size = 44 }: { name?: string; size?: number }) {
  const colors = useColors();
  const initials = (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <View
      style={[
        styles.disc,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.accent + '22',
          borderColor: colors.accent + '44',
        },
      ]}
    >
      {initials ? (
        <Text style={[styles.initials, { color: colors.accent, fontSize: size * 0.38 }]}>{initials}</Text>
      ) : (
        <Icon name="account-outline" size={Math.round(size * 0.58)} color={colors.accent} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  initials: { fontWeight: '800' },
});
