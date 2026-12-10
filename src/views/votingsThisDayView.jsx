export function VotingsThisDayView(props){
    return (
      <div className="timeline">

        <div
          className="timelineRow"
          style={props.width ? { width: props.width + "px" } : undefined}>

          <div className="timelineDocTrack">
            {props.votingDocsOnSelectedDay.map(getBox)}
          </div>

        </div>
      </div>
    );
    
    function getBox(doc, isSelected){
      return (
        <button 
          key={doc.dok_id} 
          className={ (doc.dok_id.toLowerCase() === props.currentDoc.dok_id) ? "timelineDocBox timelineSelected" : "timelineDocBox"}
          onClick={() => { onDocClickACB(doc) }}
          >
          {doc.dok_id}
        </button>
      );

      function onDocClickACB(doc){
        props.onChooseDocumentACB(doc.id);
      }

    }

}
