import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyB2qAnZ_oTamBNsQzgN0KSZpIDahzSCdnQ',
  authDomain: 'nightbeforechristmas-534a9.firebaseapp.com',
  databaseURL: 'https://nightbeforechristmas-534a9-default-rtdb.firebaseio.com',
  projectId: 'nightbeforechristmas-534a9',
  storageBucket: 'nightbeforechristmas-534a9.firebasestorage.app',
  messagingSenderId: '355555414037',
  appId: '1:355555414037:web:8175d5cb519dc9a989be1c',
  measurementId: 'G-79TCT0J931',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getDatabase(app);

if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics blockers or restricted iframe environments
    });
}

export { app, db };
