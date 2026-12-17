import { LoadingView } from "./loadingView.jsx";

// Kortet på startsidan: rubrik, beskrivning, länk och förklaring
export function VotingsDocSummaryView(props){
  // Den valda voteringen gick inte att hämta (kartan visar fortfarande den förra, nedtonad)
  if (props.failed) {
    return (
      <div className="votingQuestion">
        <div className="loadingError">
          <p>Kunde inte hämta voteringen från riksdagen just nu.</p>
          <button type="button" onClick={props.onRetryACB}>Försök igen</button>
        </div>
      </div>
    );
  }
  if (!props.loaded) return <LoadingView small/>;

  return (
    // pending: en ny votering hämtas, texten tonas ner tills den är på plats
    <div className={props.pending ? "votingQuestion pending" : "votingQuestion"} aria-busy={props.pending || undefined}>
      {props.kicker && <p className="votingQuestionKicker">{props.kicker}</p>}
      <h1>{props.question}</h1>
      {props.description && <p>{props.description}</p>}
      {props.docLink && (
        <a className="votingQuestionLink" href={props.docLink} target="_blank" rel="noopener noreferrer">
          Läs mer på riksdagen.se
        </a>
      )}

      {/* Rösterna ligger alltid längst ner i kortet */}
      {props.voteCounts && (
        <div className="votingResult">
          {props.legendTitle && (
            <div className="voteLegendTitle">
              {props.legendLogo && <img src={props.legendLogo} alt=""/>}
              {props.legendTitle}
            </div>
          )}
          {/* Förklaringen till vänster, gilla/ogilla (props.likes) till höger */}
          <div className="votingResultRow">
            <ul className="voteLegend">
              {getLegendItem("Ja", "vote-yes")}
              {getLegendItem("Nej", "vote-no")}
              {getLegendItem("Avstår", "vote-abstains")}
              {getLegendItem("Frånvarande", "vote-absent")}
            </ul>
            {props.likes}
          </div>
        </div>
      )}
    </div>
  );

  function getLegendItem(label, voteClass){
    return (
      <li className={props.voteFilter && props.voteFilter !== label ? "voteLegendItem dimmed" : "voteLegendItem"}>
        <span className={"voteLegendDot " + voteClass}/>
        {label} {props.voteCounts[label]}
      </li>
    );
  }
}
