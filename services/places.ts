import {
  collection, addDoc, getDocs, getDoc, doc,
  updateDoc, deleteDoc, query, orderBy, where,
  serverTimestamp, increment, onSnapshot, limit,
} from 'firebase/firestore';
import { db } from './firebase';
import { uploadImages } from './cloudinary';
import { Category } from '../constants/theme';

export interface Place {
  id: string;
  name: string;
  description: string;
  category: Category;
  latitude: number;
  longitude: number;
  address: string;
  photos: string[];
  historicalFacts: string;
  tips: string;
  createdBy: string;
  createdByName: string;
  averageRating: number;
  ratingCount: number;
  createdAt: any;
}

export interface Comment {
  id: string;
  placeId: string;
  userId: string;
  userName: string;
  text: string;
  rating: number;
  photos: string[];
  createdAt: any;
}

export async function createPlace(
  data: Omit<Place, 'id' | 'createdAt' | 'averageRating' | 'ratingCount'>,
  photoUris: string[]
): Promise<string> {
  const photos = photoUris.length > 0 ? await uploadImages(photoUris) : [];

  const [ref] = await Promise.all([
    addDoc(collection(db, 'places'), {
      ...data, photos, averageRating: 0, ratingCount: 0, createdAt: serverTimestamp(),
    }),

    updateDoc(doc(db, 'users', data.createdBy), { pinsCount: increment(1) }).catch(() => {}),
  ]);

  return ref.id;
}

export async function getPlaces(): Promise<Place[]> {
  const snap = await getDocs(query(collection(db, 'places'), orderBy('createdAt', 'desc'), limit(100)));
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Place));
}

export async function getPlace(id: string): Promise<Place | null> {
  const snap = await getDoc(doc(db, 'places', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } as Place : null;
}

export async function getUserPlaces(uid: string): Promise<Place[]> {
  const snap = await getDocs(query(collection(db, 'places'), where('createdBy', '==', uid)));
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() } as Place))
    .sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
}

export async function filterByCategory(cat: Category): Promise<Place[]> {
  const snap = await getDocs(query(collection(db, 'places'), where('category', '==', cat)));
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() } as Place))
    .sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
}

export async function deletePlace(id: string, userId: string): Promise<void> {
  await deleteDoc(doc(db, 'places', id));
  updateDoc(doc(db, 'users', userId), { pinsCount: increment(-1) }).catch(() => {});
}

export function subscribePlaces(cb: (p: Place[]) => void) {
  return onSnapshot(
    query(collection(db, 'places'), orderBy('createdAt', 'desc')),
    snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Place)))
  );
}

export async function addComment(
  c: Omit<Comment, 'id' | 'createdAt'>,
  photoUris: string[]
): Promise<void> {
  const [photos, placeSnap] = await Promise.all([
    photoUris.length > 0 ? uploadImages(photoUris) : Promise.resolve([]),
    getDoc(doc(db, 'places', c.placeId)),
  ]);

  const prevAvg = (placeSnap.data()?.averageRating as number) || 0;
  const prevCount = (placeSnap.data()?.ratingCount as number) || 0;
  const newCount = prevCount + 1;
  const newAvg = parseFloat(((prevAvg * prevCount + c.rating) / newCount).toFixed(1));


  await Promise.all([
    addDoc(collection(db, 'places', c.placeId, 'comments'), {
      ...c, photos, createdAt: serverTimestamp(),
    }),
    updateDoc(doc(db, 'places', c.placeId), {
      averageRating: newAvg,
      ratingCount: newCount,
    }),
  ]);

  updateDoc(doc(db, 'users', c.userId), { commentsCount: increment(1) }).catch(() => {});
}

export function subscribeComments(placeId: string, cb: (c: Comment[]) => void) {
  return onSnapshot(
    query(collection(db, 'places', placeId, 'comments'), orderBy('createdAt', 'desc')),
    snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Comment)))
  );
}