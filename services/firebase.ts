import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const config = {
  apiKey: 'AIzaSyD0AdA-FWdbKJs2qrwhUpgcdZ7j7HGR3RE',
  authDomain: 'my-app-8065a.firebaseapp.com',
  projectId: 'my-app-8065a',
  storageBucket: 'my-app-8065a.firebasestorage.app',
  messagingSenderId: '580239554853',
  appId: '1:580239554853:web:5480fa07e8d1012e38c2cc',
};

const app = getApps().length === 0 ? initializeApp(config) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);