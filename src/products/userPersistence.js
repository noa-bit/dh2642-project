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
    if (!model.ready || !uid) return;   // nothing saved while loading or logged out
    setDoc(doc(db, "users", uid), modelToPersistence(model), { merge: true })
      .catch(function saveFailedACB(error) {
        console.error("Could not save user settings", error);
      });
  }

  function authChangedACB(user) {
    runInAction(function notReadyACB() { model.ready = false; });
    uid = user?.uid ?? null;
    const requestedUid = uid;

    // Logged out: clear the filters, keep what's on screen, save nothing
    if (!uid) {
      runInAction(function loggedOutACB() {
        persistenceToModel(null, model);
        model.ready = true;
      });
      return;
    }

    function loadedACB(snap) {
      if (uid !== requestedUid) return;   // user changed while loading: ignore

      runInAction(function restoreACB() {
        if (snap.exists()) persistenceToModel(snap.data(), model);
        model.ready = true;
      });

      // First login: keep what the user already chose as a guest, and save it
      if (!snap.exists()) saveACB();
    }

    function loadFailedACB(error) {
      console.error("Could not load user settings", error);
      uid = null;   // don't save over settings we couldn't read
      runInAction(function readyAnywayACB() { model.ready = true; });
    }

    getDoc(doc(db, "users", uid)).then(loadedACB).catch(loadFailedACB);
  }

  onAuthStateChanged(auth, authChangedACB);

  // Saves whenever one of the saved fields changes. Comparing a JSON string
  // means a change to any field (including inside the arrays) is noticed.
  reaction(
    function savedFieldsACB() { return JSON.stringify(modelToPersistence(model)); },
    saveACB
  );
}