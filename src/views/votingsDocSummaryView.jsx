import { LoadingView } from "./loadingView.jsx";

// Kortet på startsidan: rubrik, beskrivning, länk och förklaring
export function VotingsDocSummaryView(props){
  if (!props.loaded) return <LoadingView small/>;

  return (
    <div className="votingQuestion">
      <h1>{props.question}</h1>
      {props.description && <p>{props.description}</p>}
      {props.docLink && (
        <a className="votingQuestionLink" href={props.docLink} target="_blank" rel="noopener noreferrer">
          Läs mer på riksdagen.se
        </a>
      )}

      {props.voteCounts && (
        <ul className="voteLegend">
          {getLegendItem("Ja", "vote-yes")}
          {getLegendItem("Nej", "vote-no")}
          {getLegendItem("Avstår", "vote-abstains")}
          {getLegendItem("Frånvarande", "vote-absent")}
        </ul>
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
