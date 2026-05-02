import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { subscribePlaces, Place } from '../../services/places';
import { C, catColors, catEmoji, catLabel } from '../../constants/theme';

export default function HomeScreen() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => {
    const unsub = subscribePlaces((data) => {
      setPlaces(data);
      setLoading(false);
      setRefreshing(false);
    });
    return unsub;
  }, []));

  if (loading) return (
    <View style={s.center}>
      <ActivityIndicator size="large" color={C.primary} />
    </View>
  );

  return (
    <View style={s.root}>
      <FlatList
        data={places}
        keyExtractor={p => p.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setRefreshing(true)} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyEmoji}>📍</Text>
            <Text style={s.emptyTitle}>Няма места все още</Text>
            <Text style={s.emptySub}>Бъдете първи да добавите!</Text>
            <TouchableOpacity style={s.emptyBtn} onPress={() => router.push('/(tabs)/add')}>
              <Text style={s.emptyBtnText}>Добави място</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item: p }) => (
          <TouchableOpacity style={s.card} onPress={() => router.push(`/place/${p.id}`)} activeOpacity={0.8}>
            <View style={[s.icon, { backgroundColor: catColors[p.category] + '33' }]}>
              <Text style={s.iconText}>{catEmoji[p.category]}</Text>
            </View>
            <View style={s.info}>
              <Text style={s.name} numberOfLines={1}>{p.name}</Text>
              <Text style={s.cat}>{catLabel[p.category]}</Text>
              {p.address ? <Text style={s.addr} numberOfLines={1}>📍 {p.address}</Text> : null}
            </View>
            <View style={s.right}>
              {p.averageRating > 0 && <Text style={s.rating}>⭐ {p.averageRating.toFixed(1)}</Text>}
              <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.border, gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 22 },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 15, fontWeight: '700', color: C.text },
  cat: { fontSize: 12, color: C.textMuted },
  addr: { fontSize: 11, color: C.textMuted },
  right: { alignItems: 'flex-end', gap: 4 },
  rating: { fontSize: 12, color: C.textSub },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyEmoji: { fontSize: 64 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: C.text },
  emptySub: { fontSize: 14, color: C.textSub },
  emptyBtn: { backgroundColor: C.primary, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 24, marginTop: 4 },
  emptyBtnText: { color: '#fff', fontWeight: '700' },
});
