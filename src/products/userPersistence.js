import { doc, getDoc, setDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { reaction, runInAction } from "mobx";
import { auth, db } from "./firebaseService.js";

// What is saved. Arrays are copied so Firestore gets plain arrays, not MobX proxies.
function modelToPersistence(model) {
  return {
    mapPartyFilters: [...model.mapPartyFilters],
    mapVoteFilter: model.mapVoteFilter,
    mapConstituencyFilters: [...model.mapConstituencyFilters],
    mapPartyView: model.mapPartyView,
    selectedDate: model.selectedDate,
    currentDocId: model.currentDocId,
    selectedMemberSeat: model.selectedMemberSeat,
    lastPartyCode: model.lastPartyCode,
  };
}

// Senaste partiet sparas också i webbläsaren, så att det kommer ihåg även utan inloggning
const LAST_PARTY_KEY = "parlaview.lastPartyCode";

// Writes saved values back; anything missing gets its default.
// The position is only restored if one was saved.
function persistenceToModel(data, model) {
  model.mapPartyFilters = data?.mapPartyFilters ?? [];
  model.mapVoteFilter = data?.mapVoteFilter ?? "";
  model.mapConstituencyFilters = data?.mapConstituencyFilters ?? [];
  model.mapPartyView = data?.mapPartyView ?? true;
  model.selectedMemberSeat = data?.selectedMemberSeat ?? 1;
  model.lastPartyCode = data?.lastPartyCode ?? model.lastPartyCode;

  model.setUserLikes(data?.likedDocIds, data?.dislikedDocIds);

  if (data?.currentDocId) {
    model.setSelectedDate(data.selectedDate);
    model.chooseDocument(data.currentDocId);   // loads it via getVoting, even if it's old
  }
}

export function connectToPersistence(model) {
  let uid = null;

  function saveACB() {
    if (model.ready && uid) {
      setDoc(doc(db, "users", uid), modelToPersistence(model), { merge: true });
    }
  }

  function authChangedACB(user) {
    uid = user?.uid ?? null;
    runInAction(function notReadyACB() {
      model.ready = false;
      model.setUserLikes([], []);   // utloggad: inga egna röster
    });

    function loadedACB(snap) {
      runInAction(function restoreACB() {
        if (snap.exists()) persistenceToModel(snap.data(), model);
        model.ready = true;
      });
    }

    // Logged out, or the load failed: the app should still start
    function readyAnywayACB() {
      runInAction(function setReadyACB() { model.ready = true; });
    }

    if (!uid) return readyAnywayACB();
    getDoc(doc(db, "users", uid)).then(loadedACB).catch(readyAnywayACB);
  }

  const savedParty = readLastParty();
  if (savedParty) runInAction(function restorePartyACB() { model.lastPartyCode = savedParty; });

  function readLastParty() {
    try { return localStorage.getItem(LAST_PARTY_KEY); } catch { return null; }
  }

  function lastPartyACB() { return model.lastPartyCode; }
  function saveLastPartyACB(code) {
    try { localStorage.setItem(LAST_PARTY_KEY, code); } catch { /* t.ex. privat läge */ }
  }
  reaction(lastPartyACB, saveLastPartyACB);

  onAuthStateChanged(auth, authChangedACB);
  reaction(function savedFieldsACB() { return JSON.stringify(modelToPersistence(model)); }, saveACB);
}