export function VotingsDocSummaryView(props){
  return (
    <div
      className="votingQuestion"
      style={props.width ? { width: props.width + "px" } : undefined}>
      <h1>{props.question}</h1>
      {props.description && <p>{props.description}</p>}
      {props.docLink && (
        <a href={props.docLink} target="_blank" rel="noopener noreferrer">
          <p>riksdagen</p>
        </a>
      )}
    </div>
  );
}
