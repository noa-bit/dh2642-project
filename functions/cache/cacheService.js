import { FieldValue } from "firebase-admin/firestore";
import { db } from "../firestoreAdminService.js";

const LOCK_STALE_MS = 5 * 60 * 1000;   // a "pending" lock older than this is ignored

export function getOrFetch(type, id) {
  if (!type.validateId(id)) {
    return Promise.reject(new Error(`invalid id: ${id}`));
  }

  const ref = db.collection(type.collection).doc(id);

  function afterClaimACB(result) {
    if (result.outcome === "done") return result.record;
    if (result.outcome === "pending") return { status: "pending" };
    return fetchAndSave(type, id, ref);   // outcome "claimed": this request does the work
  }

  return claim(type, ref).then(afterClaimACB);
}

// Decides whether the record is ready, being fetched, or to be fetched.
function claim(type, ref) {
  function transactionACB(tx) {
    function decideACB(snap) {
      const data = snap.data();   // undefined if the document doesn't exist

      const isReady = data?.status === "full" && data.schemaVersion === type.schemaVersion && type.isFresh(data);
      if (isReady) {
        return { outcome: "done", record: data };
      }

      const isLocked = data?.status === "pending" && data.startedAt && Date.now() - data.startedAt.toMillis() < LOCK_STALE_MS;
      if (isLocked) {
        return { outcome: "pending" };
      }

      tx.set(ref, { status: "pending", startedAt: new Date() }, { merge: true });
      return { outcome: "claimed" };
    }

    return tx.get(ref).then(decideACB);
  }

  return db.runTransaction(transactionACB);
}

// Fetches from riksdagen, reshapes, and saves. On failure, marks the record as an error.
function fetchAndSave(type, id, ref) {
  function saveACB({ record }) {
    const full = {
      ...record,
      status: "full",
      schemaVersion: type.schemaVersion,
      fetchedAt: new Date(),
    };

    function returnFullACB() {
      return full;
    }

    // No merge: replaces the "pending" document, so startedAt and any old error disappear
    return ref.set(full).then(returnFullACB);
  }

  function recordErrorACB(error) {
    function rethrowACB() {
      throw error;
    }

    // Merge: if an older full record exists (schemaVersion re-fetch), it stays readable
    return ref
      .set({ status: "error", error: error.message, startedAt: FieldValue.delete() }, { merge: true })
      .then(rethrowACB);
  }

  return type.fetch(id)
    .then(type.reshape)
    .then(saveACB)
    .catch(recordErrorACB);
}