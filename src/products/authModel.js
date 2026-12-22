
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
  reload,
  deleteUser
} from "firebase/auth";

import { auth } from "./firebaseService.js";

// Registrera konto med valfri giltig e-postadress
export async function registerUser(email, password) {
  const cleanEmail = email.trim();

  const userCredential = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    password
  );

  try {
    await sendEmailVerification(userCredential.user);
    await signOut(auth);
    return userCredential;
  } catch (error) {
    // Ta bort kontot om verifieringsmejlet inte kunde skickas.
    try {
      await deleteUser(userCredential.user);
    } catch (deleteError) {
      await signOut(auth);
    }
    throw error;
  }
}

// Logga in med e-post och lösenord
export async function loginUser(email, password) {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await reload(userCredential.user);

  if (!userCredential.user.emailVerified) {
    await signOut(auth);
    throw new Error(
      "Du måste verifiera din e-postadress via länken vi skickat innan du kan logga in."
    );
  }

  return userCredential;
}

// Logga in med Google
export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
}

// Logga ut
export function logoutUser() {
  return signOut(auth);
}

// Lyssna på ändringar i Firebase Authentication
export function observeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

// Hämta aktuell användare
export function authCurrentUser() {
  return auth.currentUser;
}
