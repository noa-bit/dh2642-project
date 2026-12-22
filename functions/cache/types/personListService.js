import { getPersonList } from "../../riksdagen/riksdagenService.js";

const SCHEMA_VERSION = 1;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;   // re-fetched when older than a day
const MAX_BYTES = 900 * 1000;             // Firestore refuses documents over 1 MiB

// There is only one list, stored as personLists/current
function validateId(id) {
  return id === "current";
}

function fetchPersonList() {
  return getPersonList({ rdlstatus: "tjanst" });   // same filter the model uses today
}

// riksdagen gives one assignment as an object, several as an array
function toArray(value) {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function reshapePersonList(people) {
  const today = new Date().toISOString().slice(0, 10);

  // What the rep page shows: active assignments, plus every riksdagsledamot row
  // (it finds the first year in parliament from those)
  function isUsedCB(uppdrag) {
    const start = (uppdrag.from ?? "").slice(0, 10);
    const end = (uppdrag.tom ?? "").slice(0, 10);
    const isActive = start <= today && (end === "" || end >= today);
    const isMemberRow = uppdrag.typ === "kammaruppdrag" && uppdrag.roll_kod === "Riksdagsledamot";
    return isActive || isMemberRow;
  }

  // ?? null: Firestore refuses undefined, and riksdagen leaves some fields out
  function toUppdragCB(uppdrag) {
    return {
      typ: uppdrag.typ ?? null,
      roll_kod: uppdrag.roll_kod ?? null,
      organ_kod: uppdrag.organ_kod ?? null,
      uppgift: uppdrag.uppgift ?? null,
      from: uppdrag.from ?? null,
      tom: uppdrag.tom ?? null,
    };
  }

  // Same field names as riksdagen, so peopleArr looks exactly like today
  function toPersonCB(person) {
    return {
      intressent_id: person.intressent_id ?? null,
      tilltalsnamn: person.tilltalsnamn ?? null,
      efternamn: person.efternamn ?? null,
      parti: person.parti ?? null,
      valkrets: person.valkrets ?? null,
      kon: person.kon ?? null,
      fodd_ar: person.fodd_ar ?? null,
      status: person.status ?? null,
      bild_url_192: person.bild_url_192 ?? null,
      bild_url_max: person.bild_url_max ?? null,
      personuppdrag: {
        uppdrag: toArray(person.personuppdrag?.uppdrag).filter(isUsedCB).map(toUppdragCB),
      },
    };
  }

  const record = { people: people.map(toPersonCB) };

  // Fail with a clear message well before Firestore would refuse the write
  const bytes = Buffer.byteLength(JSON.stringify(record));
  if (bytes > MAX_BYTES) {
    throw new Error(`person list too big for one document: ${bytes} bytes`);
  }

  return { record };
}

// Members change (party, status, substitutes), so the list expires after a day
function isFresh(record) {
  return Date.now() - record.fetchedAt.toMillis() < MAX_AGE_MS;
}

export const personListType = {
  collection: "personLists",
  schemaVersion: SCHEMA_VERSION,
  validateId,
  fetch: fetchPersonList,
  reshape: reshapePersonList,
  isFresh,
};