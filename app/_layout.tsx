import React, { createContext, useContext, useState, useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { User } from 'firebase/auth';
import { onAuthChange, getProfile } from '../services/auth';
import { C } from '../constants/theme';

interface AuthCtx {
  user: User | null;
  profile: any;
  loading: boolean;
  reload: () => void;
}

export const AuthContext = createContext<AuthCtx>({
  user: null, profile: null, loading: true, reload: () => {},
});
export const useAuth = () => useContext(AuthContext);

export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(u: User) {
    const p = await getProfile(u.uid).catch(() => null);
    setProfile(p);
  }

  function reload() {
    if (user) loadProfile(user);
  }

  useEffect(() => {
    return onAuthChange(async (u) => {
      setUser(u);
      if (u) await loadProfile(u);
      else setProfile(null);
      setLoading(false);
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthContext.Provider value={{ user, profile, loading, reload }}>
        <StatusBar style="light" backgroundColor={C.bg} />
        <Stack screenOptions={{
          headerStyle: { backgroundColor: C.bg },
          headerTintColor: C.text,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: C.bg },
          headerBackTitle: '',
        }}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="place/[id]" options={{ title: 'Детайли',headerBackTitle: '',headerBackButtonMenuEnabled: false,}} />
        </Stack>
      </AuthContext.Provider>
    </GestureHandlerRootView>
  );
}