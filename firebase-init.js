// LXNOTE Firebase configuration.
// apiKey and appId below are intentionally blank until you provide the real values
// from Firebase Console > Project settings > General > Your apps.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore, doc, setDoc, collection, addDoc, serverTimestamp, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";

export const firebaseConfig = {
  apiKey: "PASTE_REAL_FIREBASE_API_KEY",
  authDomain: "lxnote-d9c63.firebaseapp.com",
  projectId: "lxnote-d9c63",
  storageBucket: "lxnote-d9c63.firebasestorage.app",
  messagingSenderId: "342597185313",
  appId: "PASTE_REAL_FIREBASE_APP_ID"
};
export const firebaseReady = !firebaseConfig.apiKey.startsWith("PASTE_") && !firebaseConfig.appId.startsWith("PASTE_");
export const firebaseApp = firebaseReady ? initializeApp(firebaseConfig) : null;
export const auth = firebaseApp ? getAuth(firebaseApp) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;
export const storage = firebaseApp ? getStorage(firebaseApp) : null;
export { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signOut, doc, setDoc, collection, addDoc, serverTimestamp, getDocs, query, orderBy, ref, uploadBytes, getDownloadURL };
