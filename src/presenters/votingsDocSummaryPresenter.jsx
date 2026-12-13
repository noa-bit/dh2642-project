import { observer } from "mobx-react-lite";
import { VotingsDocSummaryView } from "../views/votingsDocSummaryView.jsx";
import { getRiksdagenSearchLink, countVotes } from "../products/utilities.js";

export const VotingsDocSummaryPresenter = observer(
  function VotingsDocSummaryPresenter(props){
    // Ingen votering laddad än: visa en laddningstext i stället för påhittad data
    const loaded = Boolean(props.currentDoc?.rubrik);
    const question = loaded ? props.currentDoc.rubrik : "";
    const description = loaded ? getDescription(props.currentDoc) : "";
    const docLink = loaded ? getRiksdagenSearchLink(props.currentDoc.dok_id) : null;

    // Förklaringen (Ja/Nej/Avstår/Frånvarande). Med parti-/valkretsfilter bara de rösterna.
    const members = props.currentDoc?.ledamoter || [];
    const voteCounts = members.length > 0 ? countVotes(members, props.partyFilters, props.constituencyFilters) : null;

    return (
      <VotingsDocSummaryView
        loaded={loaded}
        question={question}
        description={description}
        docLink={docLink}
        voteCounts={voteCounts}
        voteFilter={props.voteFilter}/>
    );
  }
);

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
