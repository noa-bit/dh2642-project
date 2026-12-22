
export function parseHtmlToJson(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");

  const text = (selector) =>
    doc.querySelector(selector)?.textContent.trim() ?? null;

  // Hämta rubrik från antingen omröstningsprotokoll
  // eller betänkande
  const rubrik =
    text(".votprot h2") ||
    text(".DokumentRubrik");

  const underrubrik =
    text(".votprot h3");

  // Tabellrubriken har två rader (<b>...</b><br/>...): slå ihop dem med punkt
  // i stället för utan mellanslag ("sakfråganUtskottets")
  const caption = doc.querySelector(".vottabell caption");
  const omrostning = caption
    ? [...caption.childNodes]
        .map(node => node.textContent.trim())
        .filter(Boolean)
        .join(". ")
    : null;

  const datumRad = [...doc.querySelectorAll(".votprot p")]
    .map(p => p.textContent.trim())
    .find(p => p.startsWith("Datum:"));

  const partier = [...doc.querySelectorAll(".vottabell tbody tr")]
    .map(rad => {
      const celler = [...rad.querySelectorAll("th, td")];

      if (celler.length < 5) return null;

      return {
        parti: celler[0].textContent.trim(),
        ja: Number(celler[1].textContent.trim()),
        nej: Number(celler[2].textContent.trim()),
        avstaende: Number(celler[3].textContent.trim()),
        franvarande: Number(celler[4].textContent.trim())
      };
    })
    .filter(Boolean);

  const ledamoter = [...doc.querySelectorAll("table.votering tr")]
    .slice(1)
    .map(rad => {
      const celler = [...rad.querySelectorAll("th, td")]
        .map(cell => cell.textContent.trim());

      if (celler.length < 6) return null;

      return {
        namn: celler[0],
        parti: celler[1],
        valkrets: celler[2],
        bank: Number(celler[3]),
        avser: celler[4],
        rost: celler[5]
      };
    })
    .filter(Boolean);
    

  return {
    rubrik,
    underrubrik,
    datum: datumRad?.replace(/^Datum:\s*/, "") ?? null,
    omrostning,
    partier,
    ledamoter
  };
}

export function todayAsString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

// Riksmötena i den nuvarande mandatperioden, t.ex. ["2026/27"].
// Val hålls i september vart fjärde år (2022, 2026, ...); den nya riksdagen räknas från 1 oktober.
// Ett nytt riksmöte börjar i september.
export function currentTermRiksmoten(date = todayAsString()) {
  const year = Number(date.slice(0, 4));
  const monthDay = date.slice(5);
  const electionYear = year - (((year - 2) % 4) + 4) % 4;
  const startYear = electionYear === year && monthDay < "10-01" ? electionYear - 4 : electionYear;
  const lastRiksmote = Math.min(monthDay >= "09-01" ? year : year - 1, startYear + 3);
  const riksmoten = [];
  for (let y = startYear; y <= lastRiksmote; y++) {
    riksmoten.push(y + "/" + String(y + 1).slice(2));
  }
  return riksmoten;
}

export function getRiksdagenSearchLink(id){
  const riksdagenSearchUrl = "https://www.riksdagen.se/sv/sok/"

  return riksdagenSearchUrl + "?" + (new URLSearchParams({ avd: "dokument", sok: id})).toString();
}

// Räknar ja/nej/avstår/frånvarande bland ledamöterna i en votering.
// Med partyFilters (t.ex. ["S", "V"]) räknas bara de partiernas röster.
// Allt som inte är Ja, Nej eller Avstår räknas som Frånvarande
export const VOTE_OPTIONS = ["Ja", "Nej", "Avstår", "Frånvarande"];
export function getVoteCategory(rost){
  return VOTE_OPTIONS.includes(rost) ? rost : "Frånvarande";
}

// Riksdagens 29 valkretsar i officiell ordning, som också är ordningen de sitter i
// plenisalen från vänster till höger (Stockholms kommun först, Västerbottens län sist)
const CONSTITUENCY_ORDER = [
  "Stockholms kommun", "Stockholms län", "Södermanlands län", "Jönköpings län",
  "Uppsala län", "Östergötlands län", "Kalmar län", "Gotlands län", "Blekinge län",
  "Kronobergs län", "Skåne läns västra", "Malmö kommun", "Skåne läns södra",
  "Skåne läns norra och östra", "Göteborgs kommun", "Hallands län",
  "Västra Götalands läns norra", "Västra Götalands läns västra",
  "Västra Götalands läns östra", "Västra Götalands läns södra", "Örebro län",
  "Värmlands län", "Västmanlands län", "Dalarnas län", "Gävleborgs län",
  "Västernorrlands län", "Jämtlands län", "Norrbottens län", "Västerbottens län",
];

export function getConstituencyIndex(valkrets){
  const index = CONSTITUENCY_ORDER.indexOf(valkrets);
  return index === -1 ? CONSTITUENCY_ORDER.length : index;
}

// Valkretsarna som finns i voteringen, i officiell ordning
export function getConstituencies(members){
  const names = [...new Set((members || []).map(member => member.valkrets).filter(Boolean))];
  return names.sort((a, b) => (getConstituencyIndex(a) - getConstituencyIndex(b)) || a.localeCompare(b, "sv"));
}

// constituencyFilters: lista med valkretsar (tom = alla)
export function countVotes(members, partyFilters, constituencyFilters){
  const counts = { "Ja": 0, "Nej": 0, "Avstår": 0, "Frånvarande": 0 };

  (members || [])
    .filter(member => !partyFilters?.length || partyFilters.includes(member.parti))
    .filter(member => !constituencyFilters?.length || constituencyFilters.includes(member.valkrets))
    .forEach(member => {
      const key = (member.rost in counts) ? member.rost : "Frånvarande";
      counts[key] = counts[key] + 1;
    });

  return counts;
}
