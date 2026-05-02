import { Stack, router } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '../_layout';
import { C } from '../../constants/theme';

export default function AuthLayout() {
  const { user, loading } = useAuth();
  useEffect(() => {
    if (!loading && user) router.replace('/(tabs)');
  }, [user, loading]);

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
