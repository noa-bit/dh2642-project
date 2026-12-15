import { collection, getFirestore, connectFirestoreEmulator, doc, getDoc, getDocs, deleteDoc } from "firebase/firestore";
import { getFunctions, connectFunctionsEmulator, httpsCallable } from "firebase/functions";
import { app, db } from "./firebaseConfig.js";

import { setDoc, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";


//const db = getFirestore(app);
const functions = getFunctions(app, "europe-west1");

// Local testing against the emulators: VITE_USE_EMULATORS=true npm run dev
if (import.meta.env.VITE_USE_EMULATORS === "true") {
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
}

const getRecord = httpsCallable(functions, "getRecord");
const RETRY_MS = 2000;
const MAX_TRIES = 5;

function wait(ms) {
  return new Promise(function waitACB(resolve) {
    setTimeout(resolve, ms);
  });
}

export function castUserLike(dokId, value) {
  if (value !== 1 && value !== -1) {
    return Promise.reject(new Error("Vote must be 1 or -1"));
  }

  const user = getAuth().currentUser;
  if (!user) {
    return Promise.reject(new Error("Logga in för att rösta"));
  }

  console.log("user: "+user.uid+" dokid "+dokId+" röstade "+value);
  
  const voteRef = doc(db, "votings", dokId, "likes", user.uid);

  return setDoc(voteRef, {
    value,
    updatedAt: serverTimestamp(),
  });
}


export function removeUserLike(dokId) {
  const user = getAuth().currentUser;
  if (!user) {
    return Promise.reject(new Error("Logga in för att rösta"));
  }

  const voteRef = doc(db, "votings", dokId, "likes", user.uid);
  return deleteDoc(voteRef);
}

export function getLikes(dokId) {
  return getDocs(collection(db, "votings", dokId, "likes"))
    .then(snapshot =>
      snapshot.docs.map(likeDoc => ({
        userId: likeDoc.id,
        ...likeDoc.data(),
      }))
    );
}

// One voting, by vote document ID ("HE19SoU3p2"). Resolves with the stored record.
export function getVoting(dokId, triesLeft = MAX_TRIES) {
  function readFirestoreACB() {
    return getDoc(doc(db, "votings", dokId));
  }

  function fromFirestoreACB(snap) {
    const data = snap.data();
    if (data?.status === "full") return data; // cached: done
    return getRecord({ type: "votings", id: dokId }).then(fromFunctionACB);
  }

  function fromFunctionACB(result) {
    if (result.data.status !== "pending") return result.data;
    if (triesLeft <= 1) throw new Error("Voting is still loading. Try again.");

    function retryACB() {
      return getVoting(dokId, triesLeft - 1);
    }
    return wait(RETRY_MS).then(retryACB); // someone else is fetching it
  }

  return Promise.resolve()
    .then(readFirestoreACB)
    .then(fromFirestoreACB);
}
