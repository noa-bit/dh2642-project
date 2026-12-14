
//import { PROXY_URL } from "./apiConfig.js";
import { RIKSDAGEN_URL } from "./apiConfig.js";
import { GROUP_ID } from "./apiConfig.js";
import { PROXY_KEY } from "./apiConfig.js"

const PROXY_URL = ""

const DOC_LIST_URL = PROXY_URL + RIKSDAGEN_URL + "dokumentlista/";
const DOC_URL = PROXY_URL + RIKSDAGEN_URL + "dokument/";
const VOTE_URL = PROXY_URL + RIKSDAGEN_URL + "voteringlista/";
const PERSON_LIST_URL = PROXY_URL + RIKSDAGEN_URL + "personlista/";
const headers = { 
    /*headers : {
    "X-DH2642-Key": PROXY_KEY,
    "X-DH2642-Group": GROUP_ID,
  }*/
}

function respToJsonACB(resp){ 
  if(!resp.ok){
    throw new Error("rejected promise")
  }
  return resp.json(); }

function errorACB(error){
  throw error;
}

export function searchDocumentList(searchParams){
  const url = DOC_LIST_URL + "?" + (new URLSearchParams(searchParams)).toString()
  // For debugging 
  console.log(url);

  return fetch(url, headers)
    .then(respToJsonACB)
    .catch(errorACB);
}

export function searchVoteList(searchParams){
  const url = VOTE_URL + "?" + (new URLSearchParams(searchParams)).toString()

  console.log(url);

  return fetch(url, headers)
    .then(respToJsonACB)
    .catch(errorACB);

}

export function searchDocument(doc_name){
  const url = DOC_URL + doc_name + ".json"
  
  console.log( url);

  return fetch(url, headers)
    .then(respToJsonACB)
    .catch(errorACB);
  
}

export function searchPersonList(searchParams) {
  const url = PERSON_LIST_URL + "?" + new URLSearchParams(searchParams).toString()

  console.log(url);

  return fetch(url, headers)
    .then(respToJsonACB)
    .catch(errorACB);
}
