
// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCnnOFKuH9SRlUKlymW2wnB8xDx36ihOPU",
  authDomain: "sdrcloud-ai-jonny-3f354.firebaseapp.com",
  projectId: "sdrcloud-ai-jonny-3f354",
  storageBucket: "sdrcloud-ai-jonny-3f354.appspot.com",
  messagingSenderId: "452826340994",
  appId: "1:452826340994:web:69dfe5220230ac6631de9b"
};

// Initialize Firebase
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const storage = getStorage(app);
