export const C = {
  bg: '#0A0A0F',
  card: '#13131A',
  input: '#1C1C28',
  border: '#252535',
  primary: '#5f9fff',
  primaryLight: '#A89BFF',
  secondary: '#FF6B6B',
  text: '#F0EFF8',
  textSub: '#9896B0',
  textMuted: '#5C5A78',
  success: '#4CAF50',
  error: '#FF5252',
  warning: '#FFC107',
  star: '#FFD700',
};

export const catColors: Record<string, string> = {
  restaurant: '#FF6B6B',
  attraction: '#4ECDC4',
  nature: '#45B7D1',
  historical: '#F7DC6F',
  shopping: '#BB8FCE',
  accommodation: '#82E0AA',
  other: '#F0B27A',
};

export const catEmoji: Record<string, string> = {
  restaurant: '🍽️',
  attraction: '🏛️',
  nature: '🌿',
  historical: '🏰',
  shopping: '🛍️',
  accommodation: '🏨',
  other: '📍',
};

export const catLabel: Record<string, string> = {
  restaurant: '🍽️ Ресторант',
  attraction: '🏛️ Атракция',
  nature: '🌿 Природа',
  historical: '🏰 Историческо',
  shopping: '🛍️ Пазаруване',
  accommodation: '🏨 Настаняване',
  other: '📍 Друго',
};

export const CATEGORIES = [
  'restaurant', 'attraction', 'nature',
  'historical', 'shopping', 'accommodation', 'other',
] as const;

export type Category = typeof CATEGORIES[number];
