import { app, db } from "./firebaseConfig.js";

import {
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  collection,
  setDoc,
  serverTimestamp,
  writeBatch,
  arrayUnion,
  arrayRemove,
  connectFirestoreEmulator,
} from "firebase/firestore";

import {
  getFunctions,
  connectFunctionsEmulator,
  httpsCallable,
} from "firebase/functions";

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
  function waitACB(resolve) {
    setTimeout(resolve, ms);
  }
  return new Promise(waitACB);
}

export function castUserLike(dokId, value) {
  if (value !== 1 && value !== -1) {
    return Promise.reject(new Error("Vote must be 1 or -1"));
  }

  const user = getAuth().currentUser;
  if (!user) {
    return Promise.reject(new Error("Logga in för att rösta"));
  }

  const voteRef = doc(db, "votings", dokId, "likes", user.uid);
  const userRef = doc(db, "users", user.uid);
  const batch = writeBatch(db);

  console.log({
    projectId: app.options.projectId,
    uid: user.uid,
    votePath: voteRef.path,
    userPath: userRef.path,
    value,
  });

  batch.set(voteRef, {
    value,
    updatedAt: serverTimestamp(),
  });

  batch.set(
    userRef,
    value === 1
      ? {
          likedDocIds: arrayUnion(dokId),
          dislikedDocIds: arrayRemove(dokId),
        }
      : {
          likedDocIds: arrayRemove(dokId),
          dislikedDocIds: arrayUnion(dokId),
        },
    { merge: true }
  );

  return batch.commit();
}


export function removeUserLike(dokId) {
  const user = getAuth().currentUser;
  if (!user) {
    return Promise.reject(new Error("Logga in för att rösta"));
  }

  const voteRef = doc(db, "votings", dokId, "likes", user.uid);
  const userRef = doc(db, "users", user.uid);
  const batch = writeBatch(db);

  batch.delete(voteRef);
  batch.set(
    userRef,
    { 
      likedDocIds: arrayRemove(dokId),      
      dislikedDocIds: arrayRemove(dokId), 
    },
    { merge: true }
  );

  return batch.commit();
}

// Voteringarna en användare har röstat upp och ner (sparas i users/<uid> av castUserLike)
export function getUserLikedDocs(uid) {
  return getDoc(doc(db, "users", uid)).then(function idsACB(snap) {
    const data = snap.data() || {};
    return {
      liked: data.likedDocIds || [],
      disliked: data.dislikedDocIds || [],
    };
  });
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

function isYoungerThanADay(record) {
  return Date.now() - record.fetchedAt.toMillis() < 24 * 60 * 60 * 1000;
}

// Everyone in riksdagen's person list. Resolves with the array of people.
export function getPersonList(triesLeft = MAX_TRIES) {
  function readFirestoreACB() {
    return getDoc(doc(db, "personLists", "current"));
  }

  function fromFirestoreACB(snap) {
    const data = snap.data();
    if (data?.status === "full" && isYoungerThanADay(data)){ // cached and fresh
      return data
    }
    return getRecord({ type: "personList", id: "current" }).then(fromFunctionACB);
  }

  function fromFunctionACB(result) {
    if (result.data.status !== "pending"){
      return result.data;
    }
    if (triesLeft <= 1) {
      throw new Error("Person list is still loading. Try again.");
    }

    function retryACB() {
      return getPersonList(triesLeft - 1);
    }
    return wait(RETRY_MS).then(retryACB); // someone else is fetching it
  }

  function peopleACB(record) {
    return record.people;
  }

  return Promise.resolve()
    .then(readFirestoreACB)
    .then(fromFirestoreACB)
    .then(peopleACB);
}
