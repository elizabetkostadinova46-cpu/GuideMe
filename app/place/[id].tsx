import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, FlatList,
  Dimensions, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getPlace, subscribeComments, addComment, Place, Comment } from '../../services/places';
import { thumb } from '../../services/cloudinary';
import { useAuth } from '../_layout';
import { C, catColors, catEmoji, catLabel } from '../../constants/theme';
import * as ImagePicker from 'expo-image-picker';

const W = Dimensions.get('window').width;

function Stars({ rating, size = 16, interactive = false, onRate }: {
  rating: number; size?: number; interactive?: boolean; onRate?: (r: number) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => (
        interactive ? (
          <TouchableOpacity key={i} onPress={() => onRate?.(i)}>
            <Ionicons name={i <= rating ? 'star' : 'star-outline'} size={size} color={i <= rating ? '#FFD700' : C.textMuted} />
          </TouchableOpacity>
        ) : (
          <Ionicons key={i} name={i <= rating ? 'star' : 'star-outline'} size={size} color={i <= rating ? '#FFD700' : C.textMuted} />
        )
      ))}
    </View>
  );
}

export default function PlaceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, profile } = useAuth();
  const [place, setPlace] = useState<Place | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [text, setText] = useState('');
  const [rating, setRating] = useState(5);
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    getPlace(id).then(p => { setPlace(p); setLoading(false); });
    return subscribeComments(id, setComments);
  }, [id]);

  async function pickPhoto() {
    if (photos.length >= 3) return;
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!r.canceled) setPhotos(prev => [...prev, r.assets[0].uri]);
  }

  async function submit() {
    if (!user || !id) return;
    if (!text.trim()) { Alert.alert('Напишете отзив'); return; }
    setSubmitting(true);
    try {
      await addComment({
        placeId: id, userId: user.uid,
        userName: profile?.displayName ?? user.displayName ?? 'Потребител',
        text: text.trim(), rating, photos: [],
      }, photos);
      setText(''); setRating(5); setPhotos([]); setShowForm(false);
      const updated = await getPlace(id);
      if (updated) setPlace(updated);
    } catch { Alert.alert('Грешка', 'Не може да се добави отзив'); }
    finally { setSubmitting(false); }
  }

  if (loading || !place) return (
    <View style={s.center}><ActivityIndicator size="large" color={C.primary} /></View>
  );

  const cc = catColors[place.category];

  return (
    <>
      <Stack.Screen options={{
        title: place.name,
        headerBackVisible: false,
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()} style={{ paddingRight: 8 }}>
            <Ionicons name="chevron-back" size={28} color={C.text} />
          </TouchableOpacity>
        ),
      }} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={s.root} showsVerticalScrollIndicator={false}>

          {/* Photos */}
          {place.photos.length > 0 ? (
            <View>
              <FlatList
                data={place.photos} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={e => setPhotoIdx(Math.round(e.nativeEvent.contentOffset.x / W))}
                keyExtractor={(_, i) => String(i)}
                renderItem={({ item }) => (
                  <TouchableOpacity onPress={() => setLightbox(item)} activeOpacity={0.9}>
                    <Image source={{ uri: thumb(item, 800, 500) }} style={s.photo} />
                  </TouchableOpacity>
                )}
              />
              {place.photos.length > 1 && (
                <View style={s.dots}>
                  {place.photos.map((_, i) => <View key={i} style={[s.dot, i === photoIdx && s.dotActive]} />)}
                </View>
              )}
            </View>
          ) : (
            <View style={[s.photoPlaceholder, { backgroundColor: cc + '22' }]}>
              <Text style={{ fontSize: 80 }}>{catEmoji[place.category]}</Text>
            </View>
          )}

          {/* Header info */}
          <View style={s.header}>
            <View style={[s.badge, { backgroundColor: cc + '33', borderColor: cc + '88' }]}>
              <Text style={[s.badgeText, { color: cc }]}>{catLabel[place.category]}</Text>
            </View>
            <Text style={s.title}>{place.name}</Text>
            {place.address ? (
              <View style={s.row}>
                <Ionicons name="location-outline" size={14} color={C.textMuted} />
                <Text style={s.addr}>{place.address}</Text>
              </View>
            ) : null}
            <View style={s.row}>
              <Stars rating={place.averageRating} />
              <Text style={s.ratingText}>
                {place.averageRating > 0 ? `${place.averageRating.toFixed(1)} (${place.ratingCount} отзива)` : 'Няма оценки'}
              </Text>
            </View>
          </View>

          {/* Cards */}
          {[
            { title: '📋 Описание', body: place.description },
            place.historicalFacts ? { title: '🏰 Исторически факти', body: place.historicalFacts } : null,
            place.tips ? { title: '💡 Съвети', body: place.tips } : null,
            { title: '📌 Координати', body: `${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)}` },
          ].filter(Boolean).map((card, i) => (
            <View key={i} style={s.card}>
              <Text style={s.cardTitle}>{card!.title}</Text>
              <Text style={s.cardBody}>{card!.body}</Text>
            </View>
          ))}

          {/* Creator */}
          <View style={s.creator}>
            <View style={s.creatorAvatar}><Text style={s.creatorInitial}>{place.createdByName[0]}</Text></View>
            <View>
              <Text style={s.creatorLabel}>Добавено от</Text>
              <Text style={s.creatorName}>{place.createdByName}</Text>
            </View>
          </View>

          {/* Comments */}
          <View style={s.commentsSection}>
            <View style={s.commentsHeader}>
              <Text style={s.sectionTitle}>💬 Отзиви ({comments.length})</Text>
              {user && (
                <TouchableOpacity style={s.addBtn} onPress={() => setShowForm(!showForm)}>
                  <Ionicons name={showForm ? 'close' : 'add'} size={14} color={C.primary} />
                  <Text style={s.addBtnText}>{showForm ? 'Затвори' : 'Добави'}</Text>
                </TouchableOpacity>
              )}
            </View>

            {showForm && (
              <View style={s.form}>
                <Text style={s.formLabel}>Оценка</Text>
                <Stars rating={rating} size={26} interactive onRate={setRating} />
                <TextInput style={s.formInput} placeholder="Вашият отзив..." placeholderTextColor={C.textMuted}
                  value={text} onChangeText={setText} multiline numberOfLines={4} textAlignVertical="top" />
                <View style={s.photoRow}>
                  {photos.map((uri, i) => (
                    <View key={i}>
                      <Image source={{ uri }} style={s.formPhoto} />
                      <TouchableOpacity style={s.removePhoto} onPress={() => setPhotos(prev => prev.filter((_, j) => j !== i))}>
                        <Ionicons name="close-circle" size={18} color={C.error} />
                      </TouchableOpacity>
                    </View>
                  ))}
                  {photos.length < 3 && (
                    <TouchableOpacity style={s.addPhoto} onPress={pickPhoto}>
                      <Ionicons name="camera-outline" size={20} color={C.primary} />
                    </TouchableOpacity>
                  )}
                </View>
                <TouchableOpacity style={[s.submitBtn, submitting && { opacity: 0.6 }]} onPress={submit} disabled={submitting}>
                  {submitting ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.submitBtnText}>Публикувай</Text>}
                </TouchableOpacity>
              </View>
            )}

            {comments.length === 0 ? (
              <View style={s.emptyComments}>
                <Text style={s.emptyCommentsText}>Бъдете първи с отзив!</Text>
              </View>
            ) : (
              comments.map(c => (
                <View key={c.id} style={s.comment}>
                  <View style={s.commentHeader}>
                    <View style={s.commentAvatar}><Text style={s.commentInitial}>{c.userName[0]}</Text></View>
                    <View>
                      <Text style={s.commentName}>{c.userName}</Text>
                      <Stars rating={c.rating} size={12} />
                    </View>
                  </View>
                  <Text style={s.commentText}>{c.text}</Text>
                  {c.photos?.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
                      {c.photos.map((url, i) => (
                        <TouchableOpacity key={i} onPress={() => setLightbox(url)}>
                          <Image source={{ uri: thumb(url, 200, 150) }} style={s.commentPhoto} />
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Lightbox */}
      <Modal visible={!!lightbox} transparent animationType="fade" onRequestClose={() => setLightbox(null)}>
        <TouchableOpacity style={s.lightbox} onPress={() => setLightbox(null)} activeOpacity={1}>
          {lightbox && <Image source={{ uri: lightbox }} style={s.lightboxImg} resizeMode="contain" />}
          <TouchableOpacity style={s.lightboxClose} onPress={() => setLightbox(null)}>
            <Ionicons name="close" size={22} color="#fff" />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  photo: { width: W, height: 260, resizeMode: 'cover', backgroundColor: C.input },
  photoPlaceholder: { width: W, height: 200, alignItems: 'center', justifyContent: 'center' },
  dots: { position: 'absolute', bottom: 8, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { backgroundColor: '#fff', width: 16 },
  header: { padding: 16, gap: 8 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 24, fontWeight: '800', color: C.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addr: { fontSize: 12, color: C.textMuted, flex: 1 },
  ratingText: { fontSize: 13, color: C.textSub },
  card: { marginHorizontal: 16, marginBottom: 10, backgroundColor: C.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.border },
  cardTitle: { fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 6 },
  cardBody: { fontSize: 13, color: C.textSub, lineHeight: 20 },
  creator: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, marginBottom: 16 },
  creatorAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.primary + '44', alignItems: 'center', justifyContent: 'center' },
  creatorInitial: { fontSize: 13, fontWeight: '700', color: C.primaryLight },
  creatorLabel: { fontSize: 11, color: C.textMuted },
  creatorName: { fontSize: 13, fontWeight: '600', color: C.textSub },
  commentsSection: { paddingHorizontal: 16, gap: 10, paddingBottom: 40 },
  commentsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.primary + '22', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: C.primary + '44' },
  addBtnText: { fontSize: 12, color: C.primary, fontWeight: '600' },
  form: { backgroundColor: C.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.border, gap: 12 },
  formLabel: { fontSize: 13, color: C.textSub, fontWeight: '600' },
  formInput: { backgroundColor: C.input, borderRadius: 10, borderWidth: 1, borderColor: C.border, padding: 12, color: C.text, fontSize: 13, minHeight: 80 },
  photoRow: { flexDirection: 'row', gap: 8 },
  formPhoto: { width: 72, height: 72, borderRadius: 8, resizeMode: 'cover' },
  removePhoto: { position: 'absolute', top: -6, right: -6, backgroundColor: C.card, borderRadius: 10 },
  addPhoto: { width: 72, height: 72, borderRadius: 8, borderWidth: 2, borderColor: C.primary + '66', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', backgroundColor: C.primary + '11' },
  submitBtn: { backgroundColor: C.primary, borderRadius: 10, height: 44, alignItems: 'center', justifyContent: 'center' },
  submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  emptyComments: { alignItems: 'center', paddingVertical: 24 },
  emptyCommentsText: { fontSize: 13, color: C.textSub },
  comment: { backgroundColor: C.card, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.border, gap: 8 },
  commentHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  commentAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.primary + '33', alignItems: 'center', justifyContent: 'center' },
  commentInitial: { fontSize: 12, fontWeight: '700', color: C.primaryLight },
  commentName: { fontSize: 13, fontWeight: '600', color: C.text },
  commentText: { fontSize: 13, color: C.textSub, lineHeight: 19 },
  commentPhoto: { width: 90, height: 70, borderRadius: 8, marginRight: 8, resizeMode: 'cover' },
  lightbox: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', alignItems: 'center', justifyContent: 'center' },
  lightboxImg: { width: W, height: '80%' },
  lightboxClose: { position: 'absolute', top: 50, right: 16, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
});