import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { login } from '../../services/auth';
import { C } from '../../constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  async function doLogin() {
    if (!email.trim() || !pass) { Alert.alert('Грешка', 'Попълнете всички полета'); return; }
    setLoading(true);
    try {
      await login(email.trim(), pass);
      router.replace('/(tabs)');
    } catch {
      Alert.alert('Грешка', 'Невалиден имейл или парола');
    } finally { setLoading(false); }
  }

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

        <View style={s.logo}>
          <Text style={s.logoIcon}>📍</Text>
          <Text style={s.appName}>Tedi</Text>
          <Text style={s.tagline}>Открий. Сподели. Запомни.</Text>
        </View>

        <View style={s.form}>
          <Text style={s.title}>Добре дошли!</Text>

          <View style={s.field}>
            <Ionicons name="mail-outline" size={18} color={C.textMuted} />
            <TextInput style={s.input} placeholder="Имейл" placeholderTextColor={C.textMuted}
              value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>

          <View style={s.field}>
            <Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />
            <TextInput style={[s.input, { flex: 1 }]} placeholder="Парола" placeholderTextColor={C.textMuted}
              value={pass} onChangeText={setPass} secureTextEntry={!show} />
            <TouchableOpacity onPress={() => setShow(!show)}>
              <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.textMuted} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[s.btn, loading && s.disabled]} onPress={doLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Вход</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={s.link} onPress={() => router.push('/(auth)/register')}>
            <Text style={s.linkText}>Нямате акаунт? <Text style={{ color: C.primaryLight }}>Регистрация</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 32 },
  logo: { alignItems: 'center', gap: 8 },
  logoIcon: { fontSize: 48 },
  appName: { fontSize: 36, fontWeight: '800', color: C.text, letterSpacing: 2 },
  tagline: { fontSize: 14, color: C.textSub, fontStyle: 'italic' },
  form: { gap: 14 },
  title: { fontSize: 24, fontWeight: '700', color: C.text, marginBottom: 4 },
  field: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.input, borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, height: 52, gap: 10 },
  input: { flex: 1, color: C.text, fontSize: 15 },
  btn: { backgroundColor: C.primary, borderRadius: 12, height: 52, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  link: { alignItems: 'center' },
  linkText: { fontSize: 13, color: C.textSub },
});
