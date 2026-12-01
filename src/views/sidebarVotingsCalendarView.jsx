export function SidebarVotingsCalendarView(props){


  return (
    <div>
      <button onClick={onSearchForVotingsClickACB}>Search for votings</button>
      <div>
        { (props.votingDocsArr.length > 0) ? props.votingDocsArr.map(getLineForDocACB) : "Inga dokument" }
      </div>
    </div>
    );


    function onSearchForVotingsClickACB(event){
      props.onSearchForVotingsACB();
    }

    function getLineForDocACB(doc){
      return (
        <div key={doc.dok_id}>
          <button onClick={() => { onVotingsClickACB(doc.dok_id) }}>
            <div>{doc.publicerad}</div>
            <div>{doc.dok_id}</div>
          </button>
        </div>
      );

      function onVotingsClickACB(id){
        props.onChooseDocumentACB(id); 
      }
    }
}
