export function MemberVoteView(props){
  if (props.currentDoc?.ledamoter){
    return(
      <div>
        {getMemberVoteDetails(props.selectedMemberSeat-1)}
      </div>
    );
  } else {
    return (
      <div> waiting </div>
    );
  }

  function getMemberVoteDetails(index){
    const member = props.currentDoc.ledamoter[index];

    return (
      <div>
        Ledamot {member.namn}, på bänk {member.bank}, röstade: {member.rost}
      </div>
    );
  }
}
