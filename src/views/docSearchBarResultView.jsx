export function DocSearchBarResult (props){

  return (
    <div>
      { (props.triedToSearch) ? outputIfResults(props.resultArr) : "" }
    </div>
  );

  function outputIfResults(res){
    return (
      <div>

        { (res.length > 0) && res.map(renderVotingCB)}
        
        <a className="votingQuestionLink" href={props.docLink} target="_blank" rel="noopener noreferrer">
          Sök på riksdagen.se
        </a>
        
      </div>
    );
  }
  
  function getDocRow(doc){
    return (
      <div>
        {doc.dok_id}
      </div>
    );
  }

  function renderVotingCB(voting){
    
    const date = voting.datum.slice(0, 10);

    return (
      <article
        key={voting.dok_id}
        className="party-voting-card"
        role="button"
        tabIndex={0}
        aria-label={"Visa " + voting.beteckning}
        onClick={() => onChooseDocumentACB(voting.dok_id, date)}>
      <span className="party-voting-date">{date}</span>
      <h3>{voting.beteckning}</h3>
      <p className="party-voting-description">
        {voting.titel || "Hämtar beskrivning..."}
      </p>
    </article>
    );
  }

  function onChooseDocumentACB(id, date){
    console.log("I ResultV, " + date)
    props.onChooseDocumentACB(id, date);
  }


  function renderResult(label, count, voteClass) {
    return (
      <li>
        <span className={"party-voting-swatch " + voteClass} />
        {label} {count}
      </li>
    );
  }

}
