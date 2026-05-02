import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getPlaces, Place } from '../../services/places';
import { C, catColors, catEmoji, catLabel, CATEGORIES, Category } from '../../constants/theme';

export default function ExploreScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [allPlaces, setAllPlaces] = useState<Place[]>([]);
  const [filtered, setFiltered] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await getPlaces();
        setAllPlaces(data);
        setFiltered(data);
      } finally { setLoading(false); }
    })();
  }, []));

  useEffect(() => {
    let data = [...allPlaces];
    if (category !== 'all') data = data.filter(p => p.category === category);
    if (query.trim()) {
      const t = query.trim().toLowerCase();
      data = data.filter(p =>
        p.name.toLowerCase().includes(t) ||
        p.description.toLowerCase().includes(t) ||
        (p.address?.toLowerCase().includes(t) ?? false)
      );
    }
    setFiltered(data);
  }, [query, category, allPlaces]);

  return (
    <View style={s.root}>
      <View style={s.searchBar}>
        <Ionicons name="search" size={18} color={C.textMuted} />
        <TextInput
          style={s.searchInput}
          placeholder="Търси места..."
          placeholderTextColor={C.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="while-editing"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={C.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow} contentContainerStyle={s.filterContent}>
        {(['all', ...CATEGORIES] as Array<Category | 'all'>).map(cat => (
          <TouchableOpacity key={cat} style={[s.chip, category === cat && s.chipActive]} onPress={() => setCategory(cat)}>
            <Text style={[s.chipText, category === cat && s.chipTextActive]}>
              {cat === 'all' ? '🗺️ Всички' : catLabel[cat]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={s.count}>{filtered.length} места</Text>

      {loading ? (
        <View style={s.center}><ActivityIndicator color={C.primary} /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={p => p.id}
          contentContainerStyle={s.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={s.emptyEmoji}>🔍</Text>
              <Text style={s.emptyText}>
                {query.length > 0 ? `Няма резултати за "${query}"` : 'Няма места'}
              </Text>
            </View>
          }
          renderItem={({ item: p }) => (
            <TouchableOpacity style={s.card} onPress={() => router.push(`/place/${p.id}`)} activeOpacity={0.8}>
              <View style={[s.icon, { backgroundColor: catColors[p.category] + '33' }]}>
                <Text style={s.iconText}>{catEmoji[p.category]}</Text>
              </View>
              <View style={s.info}>
                <Text style={s.name} numberOfLines={1}>{p.name}</Text>
                <Text style={s.desc} numberOfLines={1}>{p.description}</Text>
                {p.address ? <Text style={s.addr} numberOfLines={1}>📍 {p.address}</Text> : null}
              </View>
              {p.averageRating > 0 && <Text style={s.rating}>⭐ {p.averageRating.toFixed(1)}</Text>}
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.input, borderRadius: 12, margin: 16, marginBottom: 8, paddingHorizontal: 14, height: 48, gap: 10, borderWidth: 1, borderColor: C.border },
  searchInput: { flex: 1, color: C.text, fontSize: 15, paddingVertical: 0 },
  filterRow: { maxHeight: 44 },
  filterContent: { paddingHorizontal: 16, gap: 8, paddingVertical: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 12, color: C.textSub, fontWeight: '500' },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  count: { fontSize: 12, color: C.textMuted, paddingHorizontal: 16, paddingVertical: 6 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.border, gap: 12 },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 20 },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 14, fontWeight: '700', color: C.text },
  desc: { fontSize: 12, color: C.textSub },
  addr: { fontSize: 11, color: C.textMuted },
  rating: { fontSize: 12, color: C.textSub },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 10 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 14, color: C.textSub, textAlign: 'center' },
});