// functions/index.js
import { setGlobalOptions } from "firebase-functions";
import { onCall, HttpsError } from "firebase-functions/https";
import { getType } from "./cache/cacheRegistryService.js";
import { getOrFetch } from "./cache/cacheService.js";

setGlobalOptions({ region: "europe-west1", maxInstances: 10 });

export const getRecord = onCall(function getRecordACB(request) {
  const { type, id } = request.data ?? {};

  function fetchACB() {
    return getOrFetch(getType(type), id);
  }

  // fetchedAt is a Date/Timestamp, which arrives in the browser as {}. The views don't use it.
  function withoutFetchedAtACB({ fetchedAt, ...record }) {
    return record;
  }

  // Only HttpsError messages reach the browser; anything else arrives as "INTERNAL"
  function failedACB(error) {
    throw new HttpsError("unavailable", error.message);
  }

  return Promise.resolve()
    .then(fetchACB)
    .then(withoutFetchedAtACB)
    .catch(failedACB);
});