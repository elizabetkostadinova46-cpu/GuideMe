import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../_layout';
import { logout } from '../../services/auth';
import { getUserPlaces, deletePlace, Place } from '../../services/places';
import { C, catEmoji, catLabel, catColors } from '../../constants/theme';

export default function ProfileScreen() {
  const { user, profile, reload } = useAuth();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getUserPlaces(user.uid);
      setPlaces(data);
      reload();
    } catch (e) {
      console.log('Profile load error:', e);
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(useCallback(() => { loadData(); }, [user]));

  async function doLogout() {
    Alert.alert('Изход', 'Сигурни ли сте?', [
      { text: 'Отказ', style: 'cancel' },
      { text: 'Изход', style: 'destructive', onPress: async () => {
        await logout();
        router.replace('/(auth)/login');
      }},
    ]);
  }

  async function doDelete(place: Place) {
    Alert.alert(
      'Изтриване',
      `Сигурни ли сте, че искате да изтриете "${place.name}"?`,
      [
        { text: 'Отказ', style: 'cancel' },
        {
          text: 'Изтрий',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePlace(place.id, user!.uid);
              setPlaces(prev => prev.filter(p => p.id !== place.id));
              reload();
            } catch {
              Alert.alert('Грешка', 'Не може да се изтрие');
            }
          },
        },
      ]
    );
  }

  const name = profile?.displayName ?? user?.displayName ?? 'Потребител';
  const initials = name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <ScrollView style={s.root} contentContainerStyle={s.content}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.avatar}><Text style={s.avatarText}>{initials}</Text></View>
        <Text style={s.name}>{name}</Text>
        <Text style={s.email}>{user?.email}</Text>

        <View style={s.stats}>
          <View style={s.stat}>
            <Text style={s.statVal}>{places.length}</Text>
            <Text style={s.statLabel}>Пина</Text>
          </View>
          <View style={s.divider} />
          <View style={s.stat}>
            <Text style={s.statVal}>{profile?.commentsCount ?? 0}</Text>
            <Text style={s.statLabel}>Отзива</Text>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={s.actions}>
        <TouchableOpacity style={s.actionBtn} onPress={() => router.push('/(tabs)/add')}>
          <Ionicons name="add-circle-outline" size={20} color={C.primary} />
          <Text style={[s.actionText, { color: C.primary }]}>Ново място</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.actionBtn} onPress={doLogout}>
          <Ionicons name="log-out-outline" size={20} color={C.secondary} />
          <Text style={[s.actionText, { color: C.secondary }]}>Изход</Text>
        </TouchableOpacity>
      </View>

      {/* My places */}
      <Text style={s.sectionTitle}>🗺️ Моите места ({places.length})</Text>

      {loading ? (
        <ActivityIndicator color={C.primary} style={{ marginTop: 20 }} />
      ) : places.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyEmoji}>📍</Text>
          <Text style={s.emptyText}>Нямате добавени места</Text>
          <TouchableOpacity style={s.emptyBtn} onPress={() => router.push('/(tabs)/add')}>
            <Text style={s.emptyBtnText}>Добави първото си място</Text>
          </TouchableOpacity>
        </View>
      ) : (
        places.map(p => (
          <TouchableOpacity
            key={p.id}
            style={s.card}
            onPress={() => router.push(`/place/${p.id}`)}
            activeOpacity={0.8}
          >
            <View style={[s.icon, { backgroundColor: catColors[p.category] + '33' }]}>
              <Text style={s.iconText}>{catEmoji[p.category]}</Text>
            </View>
            <View style={s.cardInfo}>
              <Text style={s.cardName} numberOfLines={1}>{p.name}</Text>
              <Text style={s.cardCat}>{catLabel[p.category]}</Text>
              {p.averageRating > 0 && (
                <Text style={s.cardRating}>⭐ {p.averageRating.toFixed(1)} ({p.ratingCount})</Text>
              )}
            </View>
            <TouchableOpacity style={s.deleteBtn} onPress={() => doDelete(p)}>
              <Ionicons name="trash-outline" size={18} color={C.secondary} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  content: { paddingBottom: 60 },
  header: { alignItems: 'center', padding: 24, gap: 6 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.primary + '44', borderWidth: 2, borderColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  avatarText: { fontSize: 24, fontWeight: '800', color: C.primaryLight },
  name: { fontSize: 22, fontWeight: '700', color: C.text },
  email: { fontSize: 13, color: C.textSub },
  stats: { flexDirection: 'row', backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 16, marginTop: 12, alignSelf: 'stretch' },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '800', color: C.text },
  statLabel: { fontSize: 11, color: C.textMuted },
  divider: { width: 1, backgroundColor: C.border },
  actions: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 8 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.card, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.border },
  actionText: { fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: C.text, paddingHorizontal: 16, marginBottom: 8 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 12, marginHorizontal: 16, marginBottom: 8, padding: 12, borderWidth: 1, borderColor: C.border, gap: 12 },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 20 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 14, fontWeight: '600', color: C.text },
  cardCat: { fontSize: 11, color: C.textMuted },
  cardRating: { fontSize: 11, color: C.textSub, marginTop: 2 },
  deleteBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.secondary + '22', alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 14, color: C.textSub },
  emptyBtn: { backgroundColor: C.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
