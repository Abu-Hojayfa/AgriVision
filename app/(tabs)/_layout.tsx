import { Tabs, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { View, Text, Pressable, Platform, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Icon, Icons } from '@/components/ui/Icon';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { getPrefs } from '@/lib/farmStore';

/**
 * Bottom navigation.
 *
 * Five slots with one job made unmissable: Scan sits in the centre as a
 * raised green button — the single action the whole app exists for, one
 * thumb-tap from every screen. The other four tabs keep the app's quiet
 * paper-and-ink style: outline icons at rest, filled + accent when active,
 * labels always visible (icon-only bars test badly with first-time users).
 */
export default function TabsLayout() {
  const colors = useColors();
  const t = useT();
  const router = useRouter();
  const gateChecked = useRef(false);

  // First-run gate: until the farmer has completed (or skipped) setup,
  // send them to /welcome once. The ref keeps this to a single check per
  // mount; WelcomeScreen sets prefs.onboarded before routing back here.
  useEffect(() => {
    if (gateChecked.current) return;
    gateChecked.current = true;
    getPrefs()
      .then((prefs) => {
        if (!prefs.onboarded) router.replace('/welcome');
      })
      .catch(() => {});
  }, [router]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.inkMute,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: Platform.OS === 'ios' ? 0 : 6,
        },
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.rule,
          borderTopWidth: 1,
          paddingTop: 8,
          height: Platform.OS === 'ios' ? 84 : 68,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={focused ? 'home-variant' : Icons.home}
              size={24}
              color={focused ? colors.accent : typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t('tabs.history'),
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={focused ? 'book-open-page-variant' : Icons.log}
              size={24}
              color={focused ? colors.accent : typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: t('tabs.scan'),
          tabBarButton: () => <ScanTabButton />,
        }}
      />
      <Tabs.Screen
        name="ask"
        options={{
          title: t('tabs.ask'),
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={focused ? 'comment-question' : Icons.ask}
              size={24}
              color={focused ? colors.accent : typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={focused ? 'account-circle' : Icons.profile}
              size={24}
              color={focused ? colors.accent : typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
    </Tabs>
  );
}

/**
 * The centre Scan button. It is a tab-bar slot only for layout — pressing it
 * opens the full-screen scan flow (app/scan.tsx) instead of switching tabs,
 * so the user never loses their place in the tab they were on.
 */
function ScanTabButton() {
  const colors = useColors();
  const router = useRouter();
  const t = useT();

  return (
    <View style={styles.scanSlot}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('tabs.scan')}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          router.push('/scan');
        }}
        style={({ pressed }) => [
          styles.scanButton,
          {
            backgroundColor: pressed ? colors.accentDeep : colors.accent,
            borderColor: colors.paper,
          },
        ]}
      >
        <Icon name={Icons.camera} size={26} color="#FFFFFF" />
      </Pressable>
      <Text style={[styles.scanLabel, { color: colors.accent }]}>{t('tabs.scan')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scanSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  scanButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  scanLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
});
