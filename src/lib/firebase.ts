import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDoC5JVrmw1xYGFhzryLW9sG9EnqyKsF_E",
    authDomain: "money-track-70c4e.firebaseapp.com",
    projectId: "money-track-70c4e",
    storageBucket: "money-track-70c4e.firebasestorage.app",
    messagingSenderId: "50644904169",
    appId: "1:50644904169:web:0787a9699f9bfa8bf0e878",
    measurementId: "G-2CZVBXE6LP"
};

// Initialize Firebase (Singleton pattern to avoid re-initialization)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
