// Testdata: en påhittad votering med riksdagens 349 platser.
// Används av VotingsMapPresenter när ingen riktig votering är vald.
// Samma fält som parseHtmlToJson ger för varje ledamot.

// Mandatfördelningen 2022–2026, i ordning från vänster till höger i salen
const PARTIES = [
  { parti: "V", platser: 24, rost: "Nej" },
  { parti: "S", platser: 107, rost: "Nej" },
  { parti: "MP", platser: 18, rost: "Nej" },
  { parti: "C", platser: 24, rost: "Avstår" },
  { parti: "L", platser: 16, rost: "Ja" },
  { parti: "KD", platser: 19, rost: "Ja" },
  { parti: "M", platser: 68, rost: "Ja" },
  { parti: "SD", platser: 73, rost: "Ja" },
];

export const NUMBER_OF_SEATS = 349;

// Rubriken som visas ovanför röstkartan tills en riktig votering är vald
export const testVotingQuestion = "Voting question XXXXX";

// Beskrivningen som visas under röstkartan tills en riktig votering är vald
export const testVotingDescription =
  "Utskottet föreslår att riksdagen godkänner regeringens förslag om ökade anslag till försvaret under 2027. " +
  "Ja innebär att riksdagen bifaller utskottets förslag, nej att förslaget avslås.";

function makeTestMembers() {
  const members = [];
  PARTIES.forEach(function addPartyACB(party) {
    for (let i = 0; i < party.platser; i++) {
      const bank = members.length + 1;
      members.push({
        namn: "Testledamot " + bank,
        parti: party.parti,
        valkrets: "Testkrets",
        bank: bank,
        avser: "Sakfrågan",
        // Var 17:e ledamot är frånvarande, så att alla fyra färger syns
        rost: (bank % 17 === 0) ? "Frånvarande" : party.rost,
      });
    }
  });
  return members;
}

export const testMembers = makeTestMembers();
