import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { register } from '../../services/auth';
import { C } from '../../constants/theme';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  async function doRegister() {
    if (!name.trim() || !email.trim() || !pass || !confirm) {
      Alert.alert('Грешка', 'Попълнете всички полета'); return;
    }
    if (pass !== confirm) { Alert.alert('Грешка', 'Паролите не съвпадат'); return; }
    if (pass.length < 6) { Alert.alert('Грешка', 'Паролата трябва да е поне 6 символа'); return; }
    setLoading(true);
    try {
      await register(email.trim(), pass, name.trim());
      router.replace('/(tabs)');
    } catch (e: any) {
      const msg = e.code === 'auth/email-already-in-use' ? 'Имейлът вече е регистриран' : 'Грешка при регистрация';
      Alert.alert('Грешка', msg);
    } finally { setLoading(false); }
  }

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={s.back} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>

        <Text style={s.title}>Създай акаунт</Text>
        <Text style={s.sub}>Присъедини се към общността</Text>

        {[
          { label: 'Вашето име', val: name, set: setName, icon: 'person-outline', cap: 'words' as const },
          { label: 'Имейл', val: email, set: setEmail, icon: 'mail-outline', cap: 'none' as const },
        ].map((f, i) => (
          <View key={i} style={s.field}>
            <Ionicons name={f.icon as any} size={18} color={C.textMuted} />
            <TextInput style={s.input} placeholder={f.label} placeholderTextColor={C.textMuted}
              value={f.val} onChangeText={f.set} autoCapitalize={f.cap} autoCorrect={false} />
          </View>
        ))}

        <View style={s.field}>
          <Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />
          <TextInput style={[s.input, { flex: 1 }]} placeholder="Парола" placeholderTextColor={C.textMuted}
            value={pass} onChangeText={setPass} secureTextEntry />
        </View>

        <View style={s.field}>
          <Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />
          <TextInput style={[s.input, { flex: 1 }]} placeholder="Потвърди парола" placeholderTextColor={C.textMuted}
            value={confirm} onChangeText={setConfirm} secureTextEntry />
        </View>

        <TouchableOpacity style={[s.btn, loading && s.disabled]} onPress={doRegister} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Регистрация</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={s.link} onPress={() => router.back()}>
          <Text style={s.linkText}>Вече имате акаунт? <Text style={{ color: C.primaryLight }}>Вход</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, padding: 24, gap: 14, paddingTop: 60 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  title: { fontSize: 26, fontWeight: '700', color: C.text },
  sub: { fontSize: 14, color: C.textSub, marginBottom: 8 },
  field: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.input, borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, height: 52, gap: 10 },
  input: { flex: 1, color: C.text, fontSize: 15 },
  btn: { backgroundColor: C.primary, borderRadius: 12, height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  disabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  link: { alignItems: 'center' },
  linkText: { fontSize: 13, color: C.textSub },
});
