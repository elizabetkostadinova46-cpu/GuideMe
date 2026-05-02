import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, Alert,
  KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator'; 
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../_layout';
import { createPlace } from '../../services/places';
import { C, catColors, catLabel, CATEGORIES, Category } from '../../constants/theme';
 
export default function AddScreen() {
  const { user, profile } = useAuth();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [cat, setCat] = useState<Category>('attraction');
  const [facts, setFacts] = useState('');
  const [tips, setTips] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(''); 
  const [locating, setLocating] = useState(false);
 
  async function getMyLocation() {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Нямате разрешение за местоположение'); return; }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLat(loc.coords.latitude.toFixed(6));
      setLng(loc.coords.longitude.toFixed(6));
    } catch { Alert.alert('Не може да се получи местоположение'); }
    finally { setLocating(false); }
  }
 
  async function pickPhoto() {
    if (photos.length >= 5) { Alert.alert('Максимум 5 снимки'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], quality: 1,
      allowsMultipleSelection: true, selectionLimit: 5 - photos.length,
    });
    if (!result.canceled) {
      const compressed = await Promise.all(
        result.assets.map(a =>
          ImageManipulator.manipulateAsync(
            a.uri,
            [{ resize: { width: 1200 } }],
            { compress: 0.65, format: ImageManipulator.SaveFormat.JPEG }
          ).then(r => r.uri)
        )
      );
      setPhotos(prev => [...prev, ...compressed].slice(0, 5));
    }
  }
 
  async function save() {
    if (!user) { Alert.alert('Трябва да влезете'); return; }
    if (!name.trim()) { Alert.alert('Въведете название'); return; }
    if (!desc.trim()) { Alert.alert('Въведете описание'); return; }
    const la = parseFloat(lat), lo = parseFloat(lng);
    if (isNaN(la) || isNaN(lo)) { Alert.alert('Въведете валидни координати'); return; }
 
    setSaving(true);
    try {
      setUploadProgress(photos.length > 0 ? `Качване на ${photos.length} снимки...` : 'Записване...');
 
      const [address] = await Promise.all([
        // Promise.race — ако geocoder не отговори за 5 сек, продължаваме без адрес
        Promise.race([
          Location.reverseGeocodeAsync({ latitude: la, longitude: lo })
            .then(res => {
              if (!res[0]) return '';
              const r = res[0];
              const city = r.city && r.city !== 'Селище' ? r.city : (r.district ?? r.region ?? '');
              return [r.street, city, r.country].filter(Boolean).join(', ');
            }),
          new Promise<string>(resolve => setTimeout(() => resolve(''), 5000)),
        ]).catch(() => ''),
        new Promise(r => setTimeout(r, 0)),
      ]);
 
      setUploadProgress('Записване...');
      await createPlace({
        name: name.trim(), description: desc.trim(), category: cat,
        latitude: la, longitude: lo, address,
        historicalFacts: facts.trim(), tips: tips.trim(),
        photos: [], createdBy: user.uid,
        createdByName: profile?.displayName ?? user.displayName ?? 'Потребител',
      }, photos);
 
      Alert.alert('🎉 Успех!', 'Мястото беше добавено!', [{ text: 'ОК', onPress: () => {
        setName(''); setDesc(''); setFacts(''); setTips('');
        setLat(''); setLng(''); setPhotos([]);
        router.push('/(tabs)');
      }}]);
    } catch (e) {
      Alert.alert('Грешка', 'Неуспешно добавяне');
    } finally {
      setSaving(false);
      setUploadProgress('');
    }
  }
 
  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
 
        {/* Category */}
        <Text style={s.label}>🏷️ Категория</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.catScroll}>
          <View style={s.catRow}>
            {CATEGORIES.map(c => (
              <TouchableOpacity key={c} style={[s.catChip, cat === c && { backgroundColor: catColors[c] + '44', borderColor: catColors[c] }]} onPress={() => setCat(c)}>
                <Text style={[s.catText, cat === c && { color: catColors[c], fontWeight: '700' }]}>{catLabel[c]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
 
        {/* Location */}
        <Text style={s.label}>📌 Координати</Text>
        <View style={s.row}>
          <TextInput style={[s.input, { flex: 1 }]} placeholder="Latitude" placeholderTextColor={C.textMuted}
            value={lat} onChangeText={setLat} keyboardType="numeric" />
          <TextInput style={[s.input, { flex: 1 }]} placeholder="Longitude" placeholderTextColor={C.textMuted}
            value={lng} onChangeText={setLng} keyboardType="numeric" />
        </View>
        <TouchableOpacity style={s.locBtn} onPress={getMyLocation} disabled={locating}>
          {locating ? <ActivityIndicator color="#fff" size="small" /> : <><Ionicons name="locate" size={16} color="#fff" /><Text style={s.locBtnText}>Текущо местоположение</Text></>}
        </TouchableOpacity>
        <Text style={s.hint}>💡 Или намерете координатите в Google Maps</Text>
 
        {/* Info */}
        <Text style={s.label}>📝 Информация</Text>
        <TextInput style={s.input} placeholder="Название *" placeholderTextColor={C.textMuted} value={name} onChangeText={setName} />
        <TextInput style={[s.input, s.area]} placeholder="Описание *" placeholderTextColor={C.textMuted}
          value={desc} onChangeText={setDesc} multiline numberOfLines={4} textAlignVertical="top" />
        <TextInput style={[s.input, s.area]} placeholder="🏰 Исторически факти" placeholderTextColor={C.textMuted}
          value={facts} onChangeText={setFacts} multiline numberOfLines={3} textAlignVertical="top" />
        <TextInput style={[s.input, s.area]} placeholder="💡 Съвети за посетители" placeholderTextColor={C.textMuted}
          value={tips} onChangeText={setTips} multiline numberOfLines={3} textAlignVertical="top" />
 
        {/* Photos */}
        <Text style={s.label}>📷 Снимки ({photos.length}/5)</Text>
        <View style={s.photoRow}>
          {photos.map((uri, i) => (
            <View key={i} style={s.photoWrap}>
              <Image source={{ uri }} style={s.photo} />
              <TouchableOpacity style={s.photoRemove} onPress={() => setPhotos(prev => prev.filter((_, j) => j !== i))}>
                <Ionicons name="close-circle" size={20} color={C.error} />
              </TouchableOpacity>
            </View>
          ))}
          {photos.length < 5 && (
            <TouchableOpacity style={s.photoAdd} onPress={pickPhoto}>
              <Ionicons name="camera-outline" size={24} color={C.primary} />
              <Text style={s.photoAddText}>Добави</Text>
            </TouchableOpacity>
          )}
        </View>
 
        {/* Save */}
        <TouchableOpacity style={[s.saveBtn, saving && { opacity: 0.6 }]} onPress={save} disabled={saving}>
          {saving
            ? <><ActivityIndicator color="#fff" /><Text style={s.saveBtnText}>{uploadProgress || 'Записване...'}</Text></>
            : <><Ionicons name="checkmark-circle" size={20} color="#fff" /><Text style={s.saveBtnText}>Добави място</Text></>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
 
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 16, gap: 10, paddingBottom: 60 },
  label: { fontSize: 15, fontWeight: '700', color: C.text, marginTop: 8 },
  input: { backgroundColor: C.input, borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 14 },
  area: { minHeight: 80, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 8 },
  catScroll: { marginHorizontal: -16 },
  catRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 4 },
  catChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  catText: { fontSize: 12, color: C.textSub },
  locBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.primary + 'AA', borderRadius: 10, padding: 10 },
  locBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  hint: { fontSize: 11, color: C.textMuted, fontStyle: 'italic' },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photoWrap: { position: 'relative' },
  photo: { width: 80, height: 80, borderRadius: 10, resizeMode: 'cover' },
  photoRemove: { position: 'absolute', top: -6, right: -6, backgroundColor: C.card, borderRadius: 10 },
  photoAdd: { width: 80, height: 80, borderRadius: 10, borderWidth: 2, borderColor: C.primary + '66', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: C.primary + '11' },
  photoAddText: { fontSize: 10, color: C.primary, fontWeight: '600' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.primary, borderRadius: 14, height: 54, marginTop: 8 },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});