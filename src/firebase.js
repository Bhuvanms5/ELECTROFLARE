import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';

export const getFirebaseConfig = () => {
  // 1. Try environment variables
  const envConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://electricflare-197a8-default-rtdb.asia-southeast1.firebasedatabase.app/"
  };

  if (envConfig.apiKey && envConfig.apiKey !== 'YOUR_API_KEY') {
    return envConfig;
  }

  // 2. Try localStorage config
  try {
    const localConfigStr = localStorage.getItem('citycare_firebase_config');
    if (localConfigStr) {
      const parsed = JSON.parse(localConfigStr);
      if (parsed && parsed.apiKey && parsed.projectId) {
        if (!parsed.databaseURL) {
          parsed.databaseURL = "https://electricflare-197a8-default-rtdb.asia-southeast1.firebasedatabase.app/";
        }
        return parsed;
      }
    }
  } catch (e) {
    console.error("CityCare Database: Failed to read local config from storage", e);
  }

  // 3. Fallback to empty placeholder configuration
  return {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: "",
    databaseURL: ""
  };
};

const firebaseConfig = getFirebaseConfig();

// Check that configuration keys are loaded successfully
const isConfigured = firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "";

let app = null;
let db = null;
let rtdb = null;

if (isConfigured) {
  try {
    // If an app is already initialized, reuse it, otherwise initialize
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    rtdb = getDatabase(app);
    console.log("CityCare Database: Connected to Live Firebase Firestore and Realtime Database.");
  } catch (error) {
    console.error("CityCare Database: Firebase Initialization failed. Falling back to Local Sandbox.", error);
    db = null;
    rtdb = null;
  }
} else {
  console.log("CityCare Database: No Firebase credentials loaded. Running in local sandbox fallback mode.");
}

export { db, rtdb };
export const isFirebaseConfigured = isConfigured && db !== null && rtdb !== null;

