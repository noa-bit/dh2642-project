import { doc, getDoc, setDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { reaction, runInAction } from "mobx";
import { auth, db } from "./firebaseConfig.js";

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
  };
}

// Writes saved values back; anything missing gets its default.
// The position is only restored if one was saved.
function persistenceToModel(data, model) {
  model.mapPartyFilters = data?.mapPartyFilters ?? [];
  model.mapVoteFilter = data?.mapVoteFilter ?? "";
  model.mapConstituencyFilters = data?.mapConstituencyFilters ?? [];
  model.mapPartyView = data?.mapPartyView ?? false;
  model.selectedMemberSeat = data?.selectedMemberSeat ?? 1;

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
    runInAction(function notReadyACB() { model.ready = false; });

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

  onAuthStateChanged(auth, authChangedACB);
  reaction(function savedFieldsACB() { return JSON.stringify(modelToPersistence(model)); }, saveACB);
}