const RIKSDAGEN_URL = "https://data.riksdagen.se/"
const DOC_LIST_URL = RIKSDAGEN_URL + "dokumentlista/";
const DOC_URL = RIKSDAGEN_URL + "dokument/";
const VOTE_URL = RIKSDAGEN_URL + "voteringlista/";
const PERSON_LIST_URL = RIKSDAGEN_URL + "personlista/";

function respToJsonACB(resp){ 
  if(!resp.ok){
    throw new Error("rejected promise")
  }
  return resp.json(); }

function errorACB(error){
  throw error;
}

// Riksdagens server avbryter ibland anslutningen ("Failed to fetch"), särskilt när
// flera stora hämtningar görs samtidigt. Försök då igen några gånger, med längre
// väntan för varje försök, innan felet skickas vidare.
const RETRIES = 3;

function fetchWithRetry(url, attempt = 1){
  function retryACB(error){
    if (attempt >= RETRIES) throw error;
    return new Promise(function waitACB(resolve){ setTimeout(resolve, 1500 * attempt); })
      .then(function tryAgainACB(){ return fetchWithRetry(url, attempt + 1); });
  }
  return fetch(url).then(respToJsonACB).catch(retryACB);
}


export function searchDocumentList(searchParams){
  return fetchWithRetry(DOC_LIST_URL + "?" + (new URLSearchParams(searchParams)).toString())
    .catch(errorACB);
}

export function searchVoteList(searchParams){
  return fetchWithRetry(VOTE_URL + "?" + (new URLSearchParams(searchParams)).toString())
    .catch(errorACB);

}

export function searchDocument(doc_name){
  return fetchWithRetry(DOC_URL + doc_name + ".json")
    .catch(errorACB);
  
}

// En ledamots röster räknade per svar (Ja, Nej, Avstår, Frånvarande) under de
// riksmöten som anges, t.ex. ["2022/23", "2023/24"]. Riksdagen räknar ihop dem åt oss
// (gruppering=iid), så det blir en liten hämtning även för en hel mandatperiod.
export function searchMemberVotes(personId, riksmoten) {
  const params = new URLSearchParams({ iid: personId, gruppering: "iid", utformat: "json", sz: "10000" });
  riksmoten.forEach(function addRiksmoteACB(rm) { params.append("rm", rm); });
  return fetchWithRetry(VOTE_URL + "?" + params.toString())
    .catch(errorACB);
}

// Röster per ledamot (Ja/Nej/Avstår/Frånvarande) för alla ledamöter under riksmötena
export function searchAllMemberVotes(riksmoten) {
  const params = new URLSearchParams({ gruppering: "iid", utformat: "json", sz: "10000" });
  riksmoten.forEach(function addRiksmoteACB(rm) { params.append("rm", rm); });
  return fetchWithRetry(VOTE_URL + "?" + params.toString())
    .catch(errorACB);
}

export function searchPersonList(searchParams) {
  return fetchWithRetry(
    PERSON_LIST_URL + "?" +
    new URLSearchParams(searchParams).toString()
  )
    .catch(errorACB);
}
