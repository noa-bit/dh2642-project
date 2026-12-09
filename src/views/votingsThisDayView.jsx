export function VotingsThisDayView(props){
    return (
      <div className="timeline">

        <div
          className="timelineRow"
          style={props.width ? { width: props.width + "px" } : undefined}>

          <div className="timelineTrack">
            {props.votingDocsOnSelectedDay.map(getBox)}
          </div>

        </div>
      </div>
    );
    
    function getBox(doc, isSelected){
      return (
        <button 
          key={doc.dok_id} 
          className={ (doc.dok_id.toLowerCase() === props.currentDoc.dok_id) ? "timelineBox timelineSelected" : "timelineBox"}
          onClick={() => { onDocClickACB(doc) }}
          >
          {doc.dok_id}
        </button>
      );

      function onDocClickACB(doc){
        props.onChooseDocumentACB(doc.id);
      }

    }
    /*
    function getBox(date, isSelected){
      if (!date) {
        return <div className="timelineBox timelineEmpty"/>;
      }
      return (
        <button
          className={isSelected ? "timelineBox timelineSelected" : "timelineBox"}
          aria-current={isSelected ? "date" : undefined}
          onClick={onBoxClickACB}>
          {formatDate(date)}
        </button>
      );

      function onBoxClickACB(){
        props.onSelectDateACB(date);
      }
    }
    */

}
