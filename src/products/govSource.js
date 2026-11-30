
import { PROXY_URL } from "./apiConfig.js";

const DOC_LIST_URL = PROXY_URL + "dokumentlista/";
const DOC_URL = PROXY_URL + "dokument/";
const VOTE_URL = PROXY_URL + "voteringlista/";
const PERSON_LIST_URL = PROXY_URL + "personlista/";

// Hanterar svar från API
function respToJsonACB(resp) {
  if (!resp.ok) {
    throw new Error("Kunde inte hämta data från Riksdagens API");
  }

  return resp.json();
}

// Hanterar fel
function errorACB(error) {
  throw error;
}

// Hämtar dokumentlista
export function searchDocumentList(searchParams) {
  const url =
    DOC_LIST_URL + "?" +
    new URLSearchParams(searchParams).toString();

  console.log(url);

  return fetch(url)
    .then(respToJsonACB)
    .catch(errorACB);
}

// Hämtar omröstningslista
export function searchVoteList(searchParams) {
  const url =
    VOTE_URL + "?" +
    new URLSearchParams(searchParams).toString();

  console.log(url);

  return fetch(url)
    .then(respToJsonACB)
    .catch(errorACB);
}

// Hämtar ett specifikt dokument
export function searchDocument(doc_name) {
  const url = DOC_URL + doc_name + ".json";

  console.log(url);

  return fetch(url)
    .then(respToJsonACB)
    .catch(errorACB);
}

// Hämtar personlista från Riksdagen
export function searchPersonList(searchParams) {
  const url =
    PERSON_LIST_URL + "?" +
    new URLSearchParams(searchParams).toString();

  console.log(url);

  return fetch(url)
    .then(respToJsonACB)
    .catch(errorACB);
}
