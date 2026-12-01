export function VotingsMapView(props){
    if (props.currentDoc?.ledamoter){
      return (
        <div className="button-grid">
          {props.currentDoc.ledamoter.map(getVotedButtonACB)} 
        </div>
      );
    } else {
      return <div>waiting</div>
    }

    function getVotedButtonACB(member){
      const vote_type = (member.rost === "Ja") ? "vote-yes" : 
        ( (member.rost === "Nej") ? "vote-no" : 
        ( (member.rost === "Avstår") ? "vote-abstains" : 
        "vote-absent"));

      return(
        <button 
          key={member.bank} 
          className={vote_type} 
          onClick={() => {onMemberVoteClickACB(member.bank);}}> 
             :)
        </button>
      );

      function onMemberVoteClickACB(bank){
        props.selectSeatACB(bank);
      }

    }
    
}
