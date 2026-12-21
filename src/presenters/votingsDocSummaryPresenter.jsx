import { observer } from "mobx-react-lite";
import { VotingsDocSummaryView } from "../views/votingsDocSummaryView.jsx";
import { getRiksdagenSearchLink, countVotes } from "../products/utilitiesModel.js";
import { findParty } from "../products/partiesModel.js";

export const VotingsDocSummaryPresenter = observer(
  function VotingsDocSummaryPresenter(props){
    // Ingen votering laddad än: visa en laddningstext i stället för påhittad data
    const loaded = Boolean(props.currentDoc?.rubrik);
    // Rubriken delas i en rad med dokumenttyp, beteckning och förslagspunkt
    // ("Betänkande 2026/27:UbU2 · förslagspunkt 1") och själva rubriken under
    const heading = loaded ? splitRubrik(props.currentDoc.rubrik) : { kicker: "", title: "" };
    const description = loaded ? getDescription(props.currentDoc) : "";
    const docLink = loaded ? getRiksdagenSearchLink(props.currentDoc.underrubrik) : null;

    // Förklaringen (Ja/Nej/Avstår/Frånvarande). Med parti-/valkretsfilter bara de rösterna.
    const members = props.currentDoc?.ledamoter || [];
    // I partivyn gäller siffrorna partiet man hovrar över, annars alla (valda) partier.
    const hoveredParty = props.partyView ? props.hoveredParty : null;
    const countedParties = hoveredParty ? [hoveredParty] : props.partyFilters;
    const voteCounts = members.length > 0 ? countVotes(members, countedParties, props.constituencyFilters) : null;

    return (
      <VotingsDocSummaryView
        loaded={loaded}
        failed={props.failed}
        pending={props.pending}
        onRetryACB={props.onRetryACB}
        question={heading.title}
        kicker={heading.kicker}
        description={description}
        docLink={docLink}
        voteCounts={voteCounts}
        legendTitle={props.partyView ? getLegendTitle() : null}
        legendLogo={findParty(hoveredParty)?.squareLogo}
        voteFilter={props.voteFilter}
        likes={props.children}/>
    );

    // Vilka siffrorna gäller
    function getLegendTitle(){
      if (hoveredParty) return findParty(hoveredParty)?.name || "Politiska vildar";
      return props.partyFilters?.length > 0 ? "Valda partier" : "Alla partier";
    }
  }
);

// "Omröstning: betänkande 2026/27:UbU2 Utgiftsområde 15 Studiestöd, förslagspunkt 1" ger
// { kicker: "Betänkande 2026/27:UbU2 · förslagspunkt 1", title: "Utgiftsområde 15 Studiestöd" }.
// Rubriker utan dokument (t.ex. "Omröstning: Prövning av talmannens förslag till
// statsminister ...") får "Omröstning" som översta rad och resten som rubrik.
function splitRubrik(rubrik){
  const text = (rubrik || "").replace(/\s+/g, " ").trim().replace(/^Omröstning:\s*/i, "");
  const match = text.match(/^(\p{Ll}+) (\d{4}\/\d{2}:\S+) (.+?)(?:, förslagspunkt (\d+))?$/u);
  if (!match) return { kicker: "Omröstning", title: text };

  const [, type, designation, title, punkt] = match;
  const kicker = type.charAt(0).toUpperCase() + type.slice(1) + " " + designation +
    (punkt ? " · förslagspunkt " + punkt : "");
  return { kicker, title };
}

// Beskrivningen under rubriken: vad omröstningen gällde, t.ex.
// "Omröstning i sakfrågan. Utskottets förslag mot reservation 2 (M, SD, KD, L)."
// (underrubriken upprepar bara betänkandets namn, som redan står i rubriken)
function getDescription(doc){
  const omrostning = doc.omrostning || doc.underrubrik || "";
  if (!omrostning) return "";

  const text = omrostning.endsWith(".") ? omrostning : omrostning + ".";

  // I riksdagen betyder ja bifall till utskottets förslag och nej bifall till reservationen
  if (/förslag mot reservation/i.test(omrostning)) {
    return text + " Ja innebär bifall till utskottets förslag, nej bifall till reservationen.";
  }
  return text;
}
