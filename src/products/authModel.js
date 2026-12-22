
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  reload,
  deleteUser
} from "firebase/auth";

import { auth } from "./firebaseService.js";

function isGmailAddress(email) {
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email.trim());
}

export async function registerUser(email, password) {
  const cleanEmail = email.trim();

  if (!isGmailAddress(cleanEmail)) {
    throw new Error("Endast Gmail-adresser (@gmail.com) tillåts.");
  }

  const userCredential = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    password
  );

  try {
    await sendEmailVerification(userCredential.user);
    return userCredential;
  } catch (error) {
    await deleteUser(userCredential.user);
    throw error;
  }
}

export async function loginUser(email, password) {
  const cleanEmail = email.trim();

  if (!isGmailAddress(cleanEmail)) {
    throw new Error("Endast Gmail-adresser (@gmail.com) tillåts.");
  }

  const userCredential = await signInWithEmailAndPassword(
    auth,
    cleanEmail,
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

export function logoutUser() {
  return signOut(auth);
}

export function observeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export function authCurrentUser() {
  return auth.currentUser;
}