import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC8bL1gkk8yAnSbqCraUibpuPIDtv72KSI",
  authDomain: "iprog-project-389f7.firebaseapp.com",
  projectId: "iprog-project-389f7",
  storageBucket: "iprog-project-389f7.firebasestorage.app",
  messagingSenderId: "641039158000",
  appId: "1:641039158000:web:a73006ac24920cfde0d035"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
