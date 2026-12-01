export function VotingsDocSummaryView(props){
  return (
    <div>
      {(props.currentDoc.rubrik) ? props.currentDoc.rubrik : "no chosen document"}
    </div>
  );
}
