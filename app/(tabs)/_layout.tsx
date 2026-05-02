import { Tabs, router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../_layout';
import { C } from '../../constants/theme';

export default function TabsLayout() {
  const { user, loading } = useAuth();
  useEffect(() => {
    if (!loading && !user) router.replace('/(auth)/login');
  }, [user, loading]);

  return (
    <Tabs screenOptions={{
      tabBarStyle: {
        backgroundColor: C.card, borderTopColor: C.border,
        height: Platform.OS === 'ios' ? 88 : 64,
        paddingBottom: Platform.OS === 'ios' ? 28 : 8,
      },
      tabBarActiveTintColor: C.primary,
      tabBarInactiveTintColor: C.textMuted,
      headerStyle: { backgroundColor: C.bg },
      headerTintColor: C.text,
      headerTitleStyle: { fontWeight: '700' },
      headerShadowVisible: false,
    }}>
      <Tabs.Screen name="index" options={{ title: 'Места', tabBarIcon: ({ color, size }) => <Ionicons name="location" size={size} color={color} /> }} />
      <Tabs.Screen name="explore" options={{ title: 'Търси', tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={color} /> }} />
      <Tabs.Screen name="add" options={{ title: 'Добави', tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size} color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Профил', tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} /> }} />
    </Tabs>
  );
}
