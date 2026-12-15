// Ordning från vänster till höger i riksdagen.
// website: partiets egen webbplats ("Läs mer" på partisidan).
// logo: rund logga för partiväljaren. squareLogo: kvadratisk logga i ledamotsrutan
// (saknas filen visas partiförkortningen på partifärg).
export const parties = [
  { code: "V", website: "https://www.vansterpartiet.se", logo: "/logos/v.png", squareLogo: "/logos/square/v.png", name: "Vänsterpartiet", color: "#ED1C24", textColor: "white", description: "Socialistiskt och feministiskt parti, grundat 1917." },
  { code: "S", website: "https://www.socialdemokraterna.se", logo: "/logos/s.png", squareLogo: "/logos/square/s.png", name: "Socialdemokraterna", color: "#FF0009", textColor: "white", description: "Socialdemokratiskt parti, grundat 1889." },
  { code: "MP", website: "https://www.mp.se", logo: "/logos/mp.png", squareLogo: "/logos/square/mp.png", name: "Miljöpartiet", color: "#00A13B", textColor: "white", description: "Grönt parti, grundat 1981." },
  { code: "C", website: "https://www.centerpartiet.se", logo: "/logos/c.png", squareLogo: "/logos/square/c.png", name: "Centerpartiet", color: "#183E2F", textColor: "white", description: "Liberalt centerparti, grundat 1913." },
  { code: "L", website: "https://www.liberalerna.se", logo: "/logos/l.png?v=2", squareLogo: "/logos/square/l.png?v=2", name: "Liberalerna", color: "#006AB3", textColor: "white", description: "Socialliberalt parti, grundat 1934." },
  { code: "M", website: "https://moderaterna.se", logo: "/logos/m.png", squareLogo: "/logos/square/m.png", name: "Moderaterna", color: "#293D9B", textColor: "white", description: "Liberalkonservativt parti, grundat 1904." },
  { code: "KD", website: "https://kristdemokraterna.se", logo: "/logos/kd.png", squareLogo: "/logos/square/kd.png", name: "Kristdemokraterna", color: "#015EA1", textColor: "white", description: "Kristdemokratiskt parti, grundat 1964." },
  { code: "SD", website: "https://sd.se", logo: "/logos/sd.png", squareLogo: "/logos/square/sd.png", name: "Sverigedemokraterna", color: "#FFDE00", textColor: "#0d1b36", description: "Nationalkonservativt parti, grundat 1988." }
];

// "Alla partier": rutan mitt bland partiloggorna på partisidan, visar alla ledamöter
export const ALL_PARTIES = { code: "alla", logo: "/logo.svg", name: "Alla partier", color: "#3E3D40", textColor: "white", description: "Alla ledamöter i riksdagen, från samtliga partier." };

export function findParty(code) {
  return parties.find(party => party.code === code) || null;
}

// Partiledarroller. Miljöpartiet har två språkrör i stället för en partiledare.
const LEADER_ROLES = ["Partiledare", "Språkrör"];

// API:et ger ett objekt i stället för en lista när det bara finns ett uppdrag
export function getAssignments(person) {
  const assignments = person?.personuppdrag?.uppdrag;
  if (!assignments) return [];
  return Array.isArray(assignments) ? assignments : [assignments];
}

// Ger "Partiledare" eller "Språkrör" om personen har en sådan roll just nu, annars null
export function getLeaderRole(person) {
  const today = new Date().toISOString().slice(0, 10);

  const assignment = getAssignments(person).find(
    uppdrag =>
      uppdrag.typ === "partiuppdrag" &&
      LEADER_ROLES.includes(uppdrag.roll_kod) &&
      (!uppdrag.tom || uppdrag.tom.slice(0, 10) >= today) &&
      (!uppdrag.from || uppdrag.from.slice(0, 10) <= today)
  );

  return assignment ? assignment.roll_kod : null;
}
