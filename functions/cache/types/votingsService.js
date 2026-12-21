// The votings type: how to fetch one voting and what to store.

import { getDocument, getVoteRows } from "../../riksdagen/riksdagenService.js";

const SCHEMA_VERSION = 2;   // raise when the stored shape changes → old records get re-fetched
const MAX_ID_LENGTH = 32;

// 1. Vote document IDs: HE19SoU3p2, HE19UFöU1p2, HE191130-1   ← changes if keyed by votering_id
//    \p{L} allows letters beyond A–Z (like ö); the u flag turns it on.
const DOK_ID_PATTERN = new RegExp(`^[\\p{L}0-9-]{1,${MAX_ID_LENGTH}}$`, "u");

function validateId(dokId) {
  return typeof dokId === "string" && DOK_ID_PATTERN.test(dokId);
}

// 2. Vote document first, then its rows                       ← changes if keyed by votering_id
//    A missing document is a 404, so the client throws → the engine records the error.
function fetchVoting(dokId) {
  function fetchRowsACB(status) {
    const doc = status.dokument;

    function withDocACB(rows) {
      return { doc, rows };
    }

    return getVoteRows({ rm: doc.rm, bet: doc.beteckning, punkt: doc.tempbeteckning })
      .then(withDocACB);
  }

  return getDocument(dokId).then(fetchRowsACB);
}

// "Omröstning i sakfrågan. Utskottets förslag mot reservation 1 (M, SD, KD, L)"
// from the vote table's caption, joined with ". " like parseHtmlToJson did.
// Some votes (e.g. for prime minister) have no proper caption → "".
function stripTagsCB(part) {
  return part.replace(/<[^>]*>/g, "").trim();
}

function getOmrostning(html) {
  const match = /<caption>([\s\S]*?)<\/caption>/.exec(html ?? "");
  if (!match) return "";
  return match[1].split(/<br\s*\/?>/).map(stripTagsCB).filter(Boolean).join(". ");
}

function reshapeVoting({ doc, rows }) {

    // 3. Keep this voting's rows, one entry per member, sorted by seat
    function toLedamotCB(row) {
    return {
        intressent_id: row.intressent_id,
        namn: row.namn,
        parti: row.parti,
        valkrets: row.valkrets,
        bank: Number(row.banknummer),
        avser: row.avser,
        rost: row.rost,
    };
    }

    // ledamoter[seat - 1] in memberVoteView depends on this order
    function byBankCB(a, b) {
    return a.bank - b.bank;
    }

  function sameVotingCB(row) {
    return row.votering_id === doc.sourceid;
  }

  const ledamoter = rows.filter(sameVotingCB).map(toLedamotCB).sort(byBankCB);

  // Rows may not be published yet; a later retry picks them up.
  if (ledamoter.length === 0) {
    throw new Error(`no vote rows yet for ${doc.dok_id} (votering ${doc.sourceid})`);
  }

  return {
    record: {
      dokId: doc.dok_id,
      voteringId: doc.sourceid,
      rm: doc.rm,
      beteckning: doc.beteckning,
      punkt: doc.tempbeteckning,
      rubrik: doc.titel,
      underrubrik: doc.subtitel,
      omrostning: getOmrostning(doc.html),
      datum: doc.datum,
      ledamoter,
    },
  };
  // Later, member history adds children: { members: [...] } here.
}

// 4. Votes are final
function isFresh() {
  return true;
}

// 5. discoverNew(cursor) → Promise<{ ids, nextCursor }>     ← nightly job, later phase; skip for now
//    getDocumentListPage({ doktyp: "votering", from: cursor, sort: "datum", sortorder: "asc" }),
//    page through, ids = each dok_id, nextCursor = datum of the newest one.

export const votingsType = {
  collection: "votings",
  schemaVersion: SCHEMA_VERSION,
  validateId,
  fetch: fetchVoting,
  reshape: reshapeVoting,
  isFresh,
  // discoverNew,   ← add with the nightly job
};
