
export function MemberVoteView(props) {
  const members = props.currentDoc?.ledamoter;

  if (!members) {
    return <div>Waiting for voting data...</div>;
  }

  if (props.selectedMemberSeat == null) {
    return <div>Välj en ledamot i kammaren.</div>;
  }

  const index = props.selectedMemberSeat - 1;
  const member = members[index];

  if (!member) {
    return (
      <div>
        Ingen ledamot hittades på bänk {props.selectedMemberSeat}.
      </div>
    );
  }
  return (
    <div>
      Ledamot {member.namn}, på bänk {member.bank}, röstade: {member.rost}
    </div>
  );
}
