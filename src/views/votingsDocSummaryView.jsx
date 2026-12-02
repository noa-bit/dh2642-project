export function VotingsDocSummaryView(props){
  return (
    <div className="votingQuestion">
      <h1>{props.question}</h1>
      {props.description && <p>{props.description}</p>}
    </div>
  );
}
