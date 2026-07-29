import { Tabs } from 'expo-router';
import { View, Platform } from 'react-native';
import { Icon, Icons } from '@/components/ui/Icon';
import { useColors } from '@/theme';

export default function TabsLayout() {
  const colors = useColors();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.inkMute,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: Platform.OS === 'ios' ? 0 : 4,
        },
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.rule,
          borderTopWidth: 1,
          paddingTop: 8,
          height: Platform.OS === 'ios' ? 80 : 64,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View className="items-center justify-center">
              <Icon
                name={focused ? Icons.home : 'home-outline'}
                size="lg"
                color={focused ? colors.accent : color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color, focused }) => (
            <View className="items-center justify-center">
              <Icon
                name={focused ? 'book-open-page-variant' : Icons.log}
                size="lg"
                color={focused ? colors.accent : color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="ask"
        options={{
          title: 'Ask AI',
          tabBarIcon: ({ color, focused }) => (
            <View className="items-center justify-center">
              <Icon
                name={focused ? 'microphone' : Icons.ask}
                size="lg"
                color={focused ? colors.accent : color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <View className="items-center justify-center">
              <Icon
                name={focused ? 'account-circle' : Icons.profile}
                size="lg"
                color={focused ? colors.accent : color}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}