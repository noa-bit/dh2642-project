//The only file that talks to data.riksdagen.se. 
// Handles the API response so the type files get clean arrays and clear errors.

const RIKSDAGEN_URL = "https://data.riksdagen.se/";
const TIMEOUT_MS = 15000;
const DOC_PAGE_SIZE = 200;   // dokumentlista never returns more per page
const VOTE_ROWS_MAX = 5000;  // one point ≈ 350 rows

function fetchJson(path, params) {
  function respToJsonACB(resp) {
    if (!resp.ok) {
        throw new Error(`riksdagen ${resp.status} for ${resp.url}`);
    }
    return resp.json();
  }

  const query = params ? "?" + new URLSearchParams(params) : "";
  return fetch(RIKSDAGEN_URL + path + query, { signal: AbortSignal.timeout(TIMEOUT_MS) })
    .then(respToJsonACB);
}

// riksdagen returns an object for one hit, an array for many, nothing for none
function toArray(value) {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

export function getVoteRows({ rm, bet, punkt }) {
    // All member rows for one proposal point
    function voteRowsACB(data) {
    return toArray(data.voteringlista.votering);
    }

  return fetchJson("voteringlista/", {
    rm, bet, punkt, sz: VOTE_ROWS_MAX, utformat: "json",
  }).then(voteRowsACB);
}

export function getDocumentListPage(filters, page = 1) {
    // One page of a document list, e.g. { doktyp: "votering", rm: "2025/26" }
    function documentListPageACB(data) {
    const list = data.dokumentlista;
    return {
        docs: toArray(list.dokument),
        page: Number(list["@sida"]),
        pages: Number(list["@sidor"]),
    };
    }

  return fetchJson("dokumentlista/", {
    ...filters, sz: DOC_PAGE_SIZE, p: page, utformat: "json",
  }).then(documentListPageACB);
}

export function getPersonList(filters) {
  function personListACB(data) {
  return toArray(data.personlista.person);
  }


  return fetchJson("personlista/", { ...filters, utformat: "json" })
    .then(personListACB);
}

export function getDocument(dokId) {
    // A single document (the vote document's HTML is in .dokument.html)
    function dokumentstatusACB(data) {
    return data.dokumentstatus;
    }
  return fetchJson(`dokument/${encodeURIComponent(dokId)}.json`)
    .then(dokumentstatusACB);
}